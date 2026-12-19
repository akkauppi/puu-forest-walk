import { bands, chunkAt, intervalAt } from './recordings.js';
import { datedContacts, plantingAt, treeAge } from './ages.js';

function land(world) {
  const { axis, heights, distances } = world;
  const n = axis.length, count = n * n;
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const index = new Uint16Array((n - 1) ** 2 * 6);
  let k = 0;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const t = j * n + i;
      const l = Math.max(0, i - 1), r = Math.min(n - 1, i + 1);
      const b = Math.max(0, j - 1), f = Math.min(n - 1, j + 1);
      const dx = (heights[j * n + l] - heights[j * n + r]) / (axis[r] - axis[l]);
      const dz = (heights[b * n + i] - heights[f * n + i]) / (axis[f] - axis[b]);
      const s = 1 / Math.hypot(dx, 1, dz);
      position.set([axis[i], heights[t], axis[j]], 3 * t);
      normal.set([dx * s, s, dz * s], 3 * t);
      uv[2 * t] = distances[t];
      if (i + 1 < n && j + 1 < n) {
        index.set([t, t + 1, t + n, t + 1, t + n + 1, t + n], k);
        k += 6;
      }
    }
  }
  return { position, normal, uv, indices: [index] };
}

const lake = {
  position: Float32Array.of(-550, 0, -540, 550, 0, -540, -550, 0, 0, 550, 0, 0),
  indices: [Uint16Array.of(0, 1, 2, 1, 3, 2)]
};
const quad = {
  position: Float32Array.of(-0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 0),
  uv: Float32Array.of(0, 0, 1, 0, 0, 1, 1, 1),
  indices: [Uint16Array.of(0, 1, 2, 1, 3, 2)]
};

function color(hex) {
  return Float32Array.from(hex.match(/../g), part => parseInt(part, 16) / 255);
}

function batch(capacity, stride = 6) {
  return { data: new Float32Array(capacity * stride), count: 0 };
}

export function prepare(gl, forest, { Mesh, table, poseTexture, texture }) {
  const { world, records, placements } = forest;
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
  const tile = { mip: true, repeat: true };
  const assets = {
    grain: texture(gl, forest.grain, 512, tile),
    bark: texture(gl, forest.bark, 512, { ...tile, anisotropy }),
    floor: forest.floor && texture(gl, forest.floor, 512, { ...tile, anisotropy }),
    ground: new Mesh(gl, land(world)),
    lake: new Mesh(gl, lake),
    pollen: new Mesh(gl, quad, 6),
    motes: new Float32Array(world.pollen.length * 2),
    templates: world.templates.map((raw, kind) => ({
      mesh: new Mesh(gl, raw, 6),
      main: batch(world.patches.reduce((n, p) => n + (p.kind === kind ? p.count : 0), 0)),
      shadow: kind === 6 ? batch(world.rocks.length * 3) : null
    }))
  };
  for (let i = 0; i < world.pollen.length; i += 3) {
    assets.motes.set(world.pollen.subarray(i, i + 3), 2 * i);
  }
  for (const record of records) {
    const { species } = record;
    const capacity = placements.filter(p => p.record === record).length;
    const count = Math.max(...record.chunks.map(c => c.data.length / 16));
    const fine = new Mesh(gl, record.fine, 16);
    const frames = record.info.metrics.length;
    record.gpu = {
      bark: color(species.bark), leaf: color(species.leaf), tips: color(species.tips), twig: color(species.twig),
      cluster: texture(gl, record.cluster, 256, { chain: true }),
      silhouette: texture(gl, record.silhouette, 256, { chain: true }),
      rings: record.rings && table(record.rings), wood: poseTexture(gl, record.wood, frames),
      levels: record.levels.map(l => ({
        wood: new Mesh(gl, l.wood, 6), crown: l.crown && new Mesh(gl, l.crown, 6),
        poses: l.poses && poseTexture(gl, l.poses, frames), cards: l.cards && table(l.cards.data),
        main: batch(capacity)
      })),
      shadow: batch(capacity), shoots: poseTexture(gl, record.shoots, frames),
      projection: new Mesh(gl, record.projection, 16),
      fine, light: record.light === record.fine ? fine : new Mesh(gl, record.light, 16),
      full: batch(count, 16), reduced: batch(count, 16)
    };
  }
  if (forest.mixed) stagger(forest);
  if (world.contacts) {
    const map = forest.mixed ? datedContacts(world.contacts, placements) : world.contacts;
    assets.contacts = texture(gl, map, 512, { rg: !forest.mixed, mip: true });
  }
  return assets;
}

// Independent clocks need separate draw ranges, but can share the large
// pose textures, geometry, material pools and sequential shoot scratch space.
export function individualRecord(record, capacity = 1) {
  const { gpu } = record;
  return { ...record, gpu: { ...gpu, shadow: batch(capacity),
    levels: gpu.levels.map(level => ({ ...level, main: batch(capacity) })) } };
}

// Split only after upload. Each species still has a single set of meshes
// and textures. A pooled draw can serve any planting date on the next frame,
// so keep the same instance capacity across all groups of the species.
function stagger(forest) {
  const species = forest.records.map(() => new Map());
  for (const tree of forest.placements) {
    const planted = plantingAt(tree.x, tree.z);
    const groups = species[tree.kind];
    if (!groups.has(planted)) {
      const record = individualRecord(tree.record, tree.record.gpu.shadow.data.length / 6);
      record.planted = planted;
      groups.set(planted, record);
    }
    tree.record = groups.get(planted);
  }
  forest.records = species.flatMap(groups => [...groups.values()]);
}

function visible(planes, x, y, z, r, h) {
  for (let i = 0; i < 6; i++) {
    const p = planes[i], n = p.normal;
    if (n.x * x + n.y * y + n.z * z + p.constant +
      (Math.abs(n.x) + Math.abs(n.z)) * r + Math.abs(n.y) * h < 0) return false;
  }
  return true;
}

function append(batch, values) {
  batch.data.set(values, 6 * batch.count++);
}

// Gather placements by species and level for shared indexed draws.
// Empty fade bands need no CPU padding because we test the eye every frame.
export function gather(forest, assets, planes, lightPlanes, observer, age, reach, omit, only) {
  const near = [];
  for (const record of forest.records) {
    const flush = treeAge(record, age);
    record.flush = flush;
    record.interval = intervalAt(record, flush);
    record.chunk = record.chunks[chunkAt(record, flush)];
    record.bands = (forest.bands ?? bands)(record, reach);
    record.gpu.shadow.count = 0;
    for (const level of record.gpu.levels) level.main.count = 0;
  }
  const shadows = !omit.has('shadows') && !only;
  for (const p of forest.placements) {
    if (only && p !== only) continue;
    const { record, x, y, z, scale } = p;
    if (!record.flush) continue;
    const dx = observer.x - x, dz = observer.z - z;
    const dy = Math.max(0, observer.y - y - p.top, y - observer.y);
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz) / scale;
    const [a, b, c, end] = record.bands;
    const { spread, height } = record.intervals[record.interval];
    const center = y + (height + 3) * 0.5 * scale;
    const h = (height + 5) * 0.5 * scale;
    const r = (spread + 1.9) * scale;
    if ((d < end || forest.world.fullShadows) && shadows && visible(lightPlanes, x, center, z, r, h)) append(record.gpu.shadow, p.transform);
    if (!visible(planes, x, center, z, (spread + 3.6) * scale, h)) continue;
    const levels = record.gpu.levels;
    if (d < b) {
      append(levels[0].main, p.transform);
      near.push(p);
    }
    if (d > a && d < end) append(levels[1].main, p.transform);
    if (d > c) append(levels[2].main, p.transform);
  }
  for (const item of assets.templates) item.main.count = 0;
  if (assets.templates.length) assets.templates[6].shadow.count = 0;
  if (omit.has('plants') || only) return near;
  for (const { kind, x, y, z, radius, data, count } of forest.world.patches) {
    const template = assets.templates[kind];
    const range = forest.world.ranges[kind] * (kind === 6 ? 1 : reach);
    const limit = range + radius;
    const dx = x - observer.x, dy = y - observer.y, dz = z - observer.z;
    if (dx * dx + dy * dy + dz * dz > limit * limit) continue;
    if (kind === 6 && shadows && visible(lightPlanes, x, y, z, radius, radius)) {
      template.shadow.data.set(data, template.shadow.count * 6);
      template.shadow.count += count;
    }
    if (!visible(planes, x, y, z, radius, radius)) continue;
    const batch = template.main;
    for (let i = 0; i < data.length; i += 6) {
      const x = data[i] - observer.x, y = data[i + 1] - observer.y, z = data[i + 2] - observer.z;
      // The herb vertex shader collapses these to points outside the range.
      if (x * x + y * y + z * z >= range * range) continue;
      const offset = batch.count++ * 6;
      for (let j = 0; j < 6; j++) batch.data[offset + j] = data[i + j];
    }
  }
  return near;
}

// Lookup table for the CPU rejection test. The shader still computes every
// visible pose from the original RGBA16F texture.
const half = Float32Array.from({ length: 65536 }, (_, i) => {
  const exponent = (i >> 10) & 31, mantissa = i & 1023;
  const value = exponent ? (1 + mantissa / 1024) * 2 ** (exponent - 15) : mantissa * 2 ** -24;
  return i & 32768 ? -value : value;
});

function interpolate(data, i, t) {
  const a = half[data[i]];
  return a + (half[data[i + 4]] - a) * t;
}

export function shootsFor(p, observer, planes, age, reach, cellOnly) {
  const { scale, transform, record } = p;
  const { full, reduced } = record.gpu;
  full.count = reduced.count = 0;
  const { data, cells } = record.chunk;
  const dx = observer.x - p.x, dz = observer.z - p.z, c = transform[4], s = transform[5];
  const x = (c * dx - s * dz) / (scale * scale), y = (observer.y - p.y) / scale;
  const z = (s * dx + c * dz) / (scale * scale);
  const cutoff = 3.92 * reach, needle = cutoff * 0.48;
  const limit = cutoff + 0.025;
  const frames = record.info.metrics.length;
  const f = Math.min(frames - 2, Math.floor(age)), t = age - f;
  const poses = record.shoots;
  for (const cell of cells) {
    if (cell.y > y + limit) break;
    if (cell.ymax < y - limit) continue;
    const ax = Math.max(0, cell.x - x, x - cell.xmax);
    const ay = Math.max(0, cell.y - y, y - cell.ymax);
    const az = Math.max(0, cell.z - z, z - cell.zmax);
    const gap = ax * ax + ay * ay + az * az;
    if (gap > limit * limit) continue;
    const end = 16 * (cell.start + cell.count);
    for (let i = cell.start * 16; i < end; i += 16) {
      let distance = gap;
      if (!cellOnly) {
        const row = data[i + 12] + data[i + 13] * 2048;
        const j = (row * frames + f) * 4;
        const size = interpolate(poses, j + 3, t);
        if (!size) continue;
        const u = interpolate(poses, j, t), v = interpolate(poses, j + 1, t), w = interpolate(poses, j + 2, t);
        const bx = data[i] * u + data[i + 1] * v + data[i + 2] * w;
        const by = data[i + 4] * u + data[i + 5] * v + data[i + 6] * w;
        const bz = data[i + 8] * u + data[i + 9] * v + data[i + 10] * w;
        distance = (x - bx) ** 2 + (y - by) ** 2 + (z - bz) ** 2;
        const max = cutoff * (0.78 + data[i + 14] * 0.22) + 0.005;
        if (distance > max * max) continue;
        const r = size * scale * 0.95 + 0.01;
        if (!visible(planes, p.x + c * bx + s * bz, p.y + scale * by, p.z - s * bx + c * bz, r, r)) continue;
      }
      const batch = record.info.needle && distance > (needle + 0.025) ** 2 ? reduced : full;
      const dst = batch.count++ * 16;
      for (let k = 0; k < 16; k++) batch.data[dst + k] = data[i + k];
    }
  }
}
