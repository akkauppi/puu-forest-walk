import { woodSurface, spraySurface } from './surfaces.js';
import { tubes, cards } from './segments.js';
import { decodePoses, halfPoses, poseCodec } from './shared/forest-poses.js';
import { readShootBasis, shootBytes, shootIndexType } from './shared/forest-shoot.js';

// Both Godot and the web player consume the same compressed PUF4 recordings.
// Offsets after the JSON header are not necessarily aligned for typed arrays.
const decoder = new TextDecoder();
const instanceFloats = 16;
function requireData(ok, reason) {
  if (!ok) throw new Error('Invalid forest data · ' + reason);
}

function blocks(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 0, count = 0;
  function take(Type = Uint8Array, stride = 1) {
    requireData(at + 4 <= bytes.length, 'missing block length');
    const size = view.getUint32(at, true);
    at += 4;
    requireData(size % (stride * Type.BYTES_PER_ELEMENT) === 0 && at + size <= bytes.length, 'block size');
    const block = bytes.subarray(at, at += size);
    count++;
    if (block.byteOffset % Type.BYTES_PER_ELEMENT) return new Type(Uint8Array.from(block).buffer);
    return new Type(block.buffer, block.byteOffset, size / Type.BYTES_PER_ELEMENT);
  }
  return {
    take, floats: (stride) => take(Float32Array, stride),
    json: () => JSON.parse(decoder.decode(take())),
    end(expected = count) {
      requireData(at === bytes.length, 'trailing bytes');
      requireData(count === expected, 'block list length');
    }
  };
}

export async function inflate(data) {
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function shootInstances(bytes, trackRows) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const instances = new Float32Array(bytes.length / shootBytes * instanceFloats);
  for (let at = 0, dest = 0; at < bytes.length; at += shootBytes, dest += instanceFloats) {
    const phase = view.getUint8(at + 9) / 255, light = view.getUint8(at + 10) / 255;
    const row = view.getUint16(at + 11, true);
    requireData(row < trackRows, 'shoot track row');
    const [side, vertical, forward] = readShootBasis(view, at);
    // Keep the split pose address exact in the shared GPU instance layout.
    instances.set([
      side.x, vertical.x, forward.x, 0,
      side.y, vertical.y, forward.y, 0,
      side.z, vertical.z, forward.z, 0,
      row % 2048, Math.floor(row / 2048), phase, light
    ], dest);
  }
  return instances;
}

export async function readPuf4(bytes) {
  requireData(bytes.length >= 8 && decoder.decode(bytes.subarray(0, 4)) === 'PUF4', 'expected PUF4');
  const expected = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(4, true);
  const expanded = await inflate(bytes.subarray(8));
  requireData(expanded.length === expected, 'decompressed length');
  const { take, floats, json, end } = blocks(expanded);
  const info = json();
  const frames = info.metrics.length;
  requireData(info.format === 4 && info.ringCodec === 'q32-v1' && info.poseCodec === poseCodec(frames) &&
    Array.isArray(info.blocks) && frames >= 2 && frames <= 129 && info.ends.at(-1) === frames - 1, 'recording metadata');
  return { info, frames, take, floats, end };
}

export async function readTree(bytes, species, path = 'shader', seasonal = false) {
  const { info, frames, take, floats, end } = await readPuf4(bytes);
  requireData(info.id === species.id, 'recording metadata');

  function image() {
    const data = take();
    requireData(data.length === (256 * 256 * 4 - 1) / 3 * 4, 'foliage mip chain');
    return data;
  }
  function surface() {
    const position = floats(3);
    const normal = floats(3);
    const uv = floats(2), uv2 = floats(2);
    requireData(position.length / 3 === uv.length / 2 && uv.length === uv2.length &&
      normal.length === position.length, 'attribute lengths');
    const indices = [take(Uint32Array, 3)];
    return { position, normal, uv, uv2, indices };
  }
  const cluster = image();
  let first = 0;
  const intervals = info.ends.map(last => {
    const metrics = info.metrics.slice(first, last + 1);
    first = last;
    return {
      height: Math.max(...metrics.map(m => m.height)),
      spread: Math.max(...metrics.map(m => m.spread))
    };
  });
  const wood = decodePoses(take(), frames);
  const { rings, levels: groups } = tubes(take(), wood, frames);
  const mesh = path === 'mesh';
  const levels = groups.map((tubes, index) => {
    // Leafless trees need the secondary forks even at the last level.
    const twigs = seasonal && !!info.phenology && !info.needle && index > 0;
    const level = { wood: woodSurface(twigs ? groups[1] : tubes, rings, wood, frames, index, mesh, twigs) };
    if (!mesh) level.tubes = tubes;
    if (!index) return level;
    const values = decodePoses(take(), frames, wood);
    const sprays = cards(take(), values, frames, info.needle);
    level.poses = halfPoses(values, frames);
    level.crown = spraySurface(sprays, values, frames, mesh);
    if (!mesh) level.cards = sprays;
    return level;
  });
  const roots = decodePoses(take(), frames, wood), silhouette = image();
  const fine = surface(), light = info.needle ? surface() : fine;
  const projection = surface();
  const instances = shootInstances(take(Uint8Array, shootBytes), roots.length / (4 * frames));
  const shoots = halfPoses(roots, frames, instances);
  const shootCount = instances.length / instanceFloats;
  const Index = shootIndexType(shootCount);
  const chunks = info.cells.map(entries => {
    const indices = take(Index);
    let offset = 0;
    const cells = entries.map(([x, y, z, w, h, d, count, radius]) => {
      const start = offset;
      offset += count;
      return { x, y, z, xmax: x + w, ymax: y + h, zmax: z + d, start, count, radius };
    });
    requireData(offset === indices.length, 'shoot index count');
    const data = new Float32Array(indices.length * instanceFloats);
    for (const [i, index] of indices.entries()) {
      requireData(index < shootCount, 'shoot index');
      const start = index * instanceFloats;
      data.set(instances.subarray(start, start + instanceFloats), i * instanceFloats);
    }
    return { data, cells: cells.sort((a, b) => a.y - b.y) };
  });
  end(info.blocks.length);
  delete info.cells;
  delete info.blocks;
  return { info, species, path, cluster, rings: mesh ? null : rings, wood: halfPoses(wood, frames),
    levels, intervals, shoots, silhouette, fine, light, projection, chunks,
    radius: Math.max(...intervals.map(level => level.spread)) };
}

export function readWorld(bytes) {
  const { take, floats, json, end } = blocks(bytes);
  const meta = json();
  requireData(meta.version === 1, 'scene version');
  const placements = floats(6), rocks = floats(3), path = floats(2);
  const axis = floats(), heights = floats(), distances = floats(), contacts = take();
  requireData(heights.length === axis.length ** 2 && distances.length === heights.length &&
    contacts.length === 512 * 512 * 2, 'terrain dimensions');
  const templates = meta.ranges.map(() => ({
    position: floats(3), normal: floats(3), color: take(Uint8Array, 4), indices: [take(Uint32Array, 3)]
  }));
  const instances = floats(6), pollen = floats(3), route = floats(7);
  end();
  let offset = 0;
  const patches = meta.patches.map(([kind, count]) => {
    const data = instances.subarray(offset, offset += 6 * count);
    // Clip entire 10 m tiles before considering individual plants.
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < data.length; i += 6) {
      x += data[i]; y += data[i + 1]; z += data[i + 2];
    }
    x /= count; y /= count; z /= count;
    let radius = 0;
    for (let i = 0; i < data.length; i += 6) {
      radius = Math.max(radius, Math.hypot(data[i] - x, data[i + 1] - y, data[i + 2] - z) + data[i + 3] * 1.6);
    }
    return { kind, data, count, x, y, z, radius };
  });
  requireData(offset === instances.length && route.length === 720 * 7, 'world placements or camera route');
  return { ...meta, placements, rocks, path, axis, heights, distances, contacts, templates, patches, pollen, route };
}

export function measure(record, age, key) {
  const metrics = record.info.metrics, a = Math.floor(age), b = Math.min(metrics.length - 1, a + 1);
  return metrics[a][key] + (metrics[b][key] - metrics[a][key]) * (age - a);
}

export function intervalAt(record, age) {
  return record.info.ends.findIndex(last => age <= last);
}

export function chunkAt(record, age) {
  return Math.min(Math.floor(age / record.info.sprigStep), record.chunks.length - 1);
}

export function bands(record, reach) {
  const near = 4.92 * reach + record.radius * (0.5 + 0.5 * reach);
  return [near - 3.35 * reach, near, 17.1 * reach, 22.5 * reach];
}

export async function download(file) {
  const embedded = globalThis.PUU_EMBEDDED;
  if (embedded) {
    const encoded = embedded[file];
    if (!encoded) throw Error('Missing recording ' + file);
    const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(encoded)
      : Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
    delete embedded[file];
    return bytes;
  }
  const response = await fetch('./data/' + file);
  if (!response.ok) throw Error(`Could not load ${file} (HTTP ${response.status})`);
  return new Uint8Array(await response.arrayBuffer());
}

export async function loadForest(palette, progress, decode = readTree) {
  let complete = 0;
  async function get(name) {
    const bytes = await download(name + '.puu');
    const result = palette[name] ? await decode(bytes, palette[name]) : await inflate(bytes);
    progress(++complete / (Object.keys(palette).length + 4));
    return result;
  }
  const [snapshot, grain, bark, floor, ...trees] = await Promise.all(
    ['world', 'surface', 'bark', 'floor', ...Object.keys(palette)].map(get)
  );
  const world = readWorld(snapshot);
  const records = world.species.map(name => trees.find(tree => tree.info.id === palette[name].id));
  const placements = [];
  for (let i = 0; i < world.placements.length; i += 6) {
    const [x, y, z, scale, yaw, kind] = world.placements.subarray(i, i + 6);
    const record = records[kind];
    const transform = Float32Array.of(x, y, z, scale, scale * Math.cos(yaw), scale * Math.sin(yaw));
    placements.push({ x, y, z, yaw, scale, kind, record, transform, top: record.info.metrics.at(-1).height * scale });
  }
  return { world, grain, bark, floor, records, placements };
}
