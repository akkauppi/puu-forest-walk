import { DoubleSide, GLSL3, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute,
  Mesh, PlaneGeometry, RawShaderMaterial } from 'three';
import { texture } from '../src/three-assets.js';
import { individualRecord } from '../src/geometry.js';
import { bands, download, inflate, measure } from '../src/recordings.js';
import palette from '../data/species.json';
import { calendar } from './seasons.js';
import { growth, pigment, ramp, surfaceState } from './park.js';

const vertexShader = `
precision highp float;
uniform mat4 projectionMatrix, viewMatrix;
uniform vec3 cameraPosition;
uniform vec2 band;
in vec3 position;
in vec4 base, size, pigment;
out vec2 st;
out vec4 leaf;
out float fade, fog;
void main() {
  vec3 eye = cameraPosition - base.xyz;
  float d = length(vec3(eye.x, eye.y - clamp(eye.y, 0., size.z), eye.z));
  fade = mix(smoothstep(band.x, band.y, d), 1., size.w);
  if (fade == 0. || size.y <= 0.) { gl_Position = vec4(2.,2.,2.,1.); return; }
  vec3 right = normalize(vec3(eye.z, 0., -eye.x) + vec3(.0001, 0., 0.));
  vec3 p = base.xyz + right * (size.x * position.x * 128. / 56.);
  p.y += size.y * (position.y * 128. + 60.) / 115.;
  float t = abs(base.w) - 1.;
  st = (vec2(mod(t, 4.), floor(t / 4.)) + .5 + vec2(sign(base.w), 1.) * position.xy) / 4.;
  leaf = pigment;
  fog = 1. - exp(-.00072 * d);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
const fragmentShader = `
precision highp float;
uniform sampler2D silhouettes;
uniform float load;
in vec2 st;
in vec4 leaf;
in float fade, fog;
out vec4 color;
void main() {
  vec4 sampledCoverage = texture(silhouettes, st);
  float threshold = fract(52.982 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))));
  float coverage = smoothstep(.20, .92, sampledCoverage.g) * leaf.a;
  if (threshold >= fade * max(coverage, min(1., sampledCoverage.r * 1.13))) discard;
  float light = sampledCoverage.b / max(.1, sampledCoverage.g);
  vec3 wood = mix(vec3(.29,.255,.22), vec3(.78,.83,.88), load * min(1., sampledCoverage.a / max(.01, sampledCoverage.r) * 1.27));
  vec3 c = mix(wood, mix(leaf.rgb * (light * 1.55 - .03), vec3(.85,.89,.93),
    load * smoothstep(.58,.93,light)), step(threshold, coverage * fade));
  color = vec4(mix(c, vec3(.64,.72,.79), fog), 1.);
}`;

function cards(renderer, count, atlas) {
  const shape = new InstancedBufferGeometry(), quad = new PlaneGeometry(1, 1);
  shape.setIndex(quad.index);
  shape.setAttribute('position', quad.attributes.position);
  const buffer = new InstancedInterleavedBuffer(new Float32Array(count * 12), 12);
  for (const [i, name] of ['base', 'size', 'pigment'].entries()) {
    shape.setAttribute(name, new InterleavedBufferAttribute(buffer, 4, i * 4));
  }
  shape.instanceCount = count;
  const uniforms = { silhouettes: { value: texture(renderer.gl, atlas, 512, { mip: true }) },
    load: { value: 0 }, band: { value: [0, 0] } };
  const mesh = new Mesh(shape, new RawShaderMaterial({ vertexShader, fragmentShader, uniforms,
    side: DoubleSide, glslVersion: GLSL3 }));
  mesh.frustumCulled = false;
  return { mesh, buffer, uniforms };
}

function recordingSpecies(id) {
  return Object.values(palette).find(s => s.id === id) ?? (id.startsWith('pinus-') ? { ...palette.pine, id } :
    { ...palette.rowan, id, leaf: id.startsWith('tilia') ? '728944' : '7b8e47', teeth: 18 });
}

// Keep decoding off the main thread while cells stream in. One outstanding
// request per worker also disambiguates two seeds of the same species.
async function decode(files) {
  const entries = files.map(file => ({ file, bytes: download(file) }));
  const records = [];
  async function run() {
    const worker = new Worker('decode.js');
    try {
      while (entries.length) {
        const job = entries.shift();
        const bytes = await job.bytes;
        const species = recordingSpecies(job.file.split('/')[1].replace(/-\d+\.puu$/, ''));
        records[files.indexOf(job.file)] = await new Promise((resolve, reject) => {
          worker.onerror = e => reject(Error(e.message));
          worker.onmessage = ({ data }) => data.error ? reject(Error(data.error)) : resolve(data.tree);
          worker.postMessage({ bytes, species, seasonal: true }, [bytes.buffer]);
        });
      }
    } finally { worker.terminate(); }
  }
  await Promise.all([run(), run()]);
  return records;
}

function urbanBands(record, reach) {
  const full = bands(record, reach);
  const t = ramp(reach, 1, 1.27);
  return [-2, -1, 10 * reach, 14 * reach].map((x, i) => x + (full[i] - x) * t);
}

export async function loadTrees() {
  const compressed = name => download(name).then(inflate);
  const { core, ring, files } = JSON.parse(new TextDecoder().decode(await compressed('trees.bin')));
  const [records, grain, bark, map, atlas] = await Promise.all([
    decode(files), ...['surface.puu', 'bark.puu', 'ground.bin', 'crowns.bin'].map(compressed)
  ]);
  for (let i = 4; i < map.length; i++) map[i] += map[i - 4];
  const world = { axis: [-1, 1], heights: [0, 0, 0, 0], distances: [0, 0, 0, 0],
    sun: [-0.62, 0.83, 0.47], pollen: [], templates: [] };
  const forest = { world, records, grain, bark, placements: [], bands: urbanBands };
  function bind(renderer, paving) {
    const trees = [], models = [];
    function add(id, x, y, z, file, flush, genus, paatyyppi, yaw) {
      const tile = files.indexOf(file);
      const model = yaw !== undefined;
      const record = model ? individualRecord(records[tile]) : records[tile];
      const p = { x, y, z, id, genus, paatyyppi, record, flush, model, scale: 1,
        top: record.info.metrics.at(-1).height, tile: (tile + 1) * (id % 2 ? 1 : -1) };
      if (model) {
        p.transform = Float32Array.of(x, y, z, 1, Math.cos(yaw), Math.sin(yaw));
        models.push(p);
      }
      trees.push(p);
    }
    for (const t of core) add(t.id, ...t.position, t.recording, t.flush, t.genus, t.paatyyppi, t.rotation);
    for (const entry of ring) add(...entry);
    const { mesh, buffer, uniforms } = cards(renderer, trees.length, atlas);
    // Ring cards share a few clocks per recording and site type. Their
    // individual dimensions still come from the appropriate recording age.
    const groups = new Map();
    for (const p of trees) {
      const key = [Math.abs(p.tile), p.genus, p.paatyyppi, p.id % 5].join('/');
      if (!p.model && groups.has(key)) p.group = groups.get(key);
      else {
        p.group = {};
        if (!p.model) groups.set(key, p.group);
      }
    }
    const last = {};
    let state;
    function update(climate, day, back) {
      state = surfaceState(climate, day);
      uniforms.load.value = 1 - (1 - state.branches) ** 6;
      for (const [i, p] of trees.entries()) {
        const g = p.group;
        if (g.climate !== climate) {
          g.clock = calendar(p.record.info, climate, { id: p.id, genus: p.genus, paatyyppi: p.paatyyppi, flush: 1 });
          g.climate = climate;
          g.day = null;
        }
        if (g.day !== day) {
          g.day = day;
          g.season = g.clock(day);
          g.extension = g.season.flush - 1;
          g.color = pigment(g.season);
        }
        const age = growth(p.flush, back, g.extension);
        p.r = age ? measure(p.record, age, 'spread') : 0;
        p.h = age ? measure(p.record, age, 'height') : 0;
        p.leaves = g.season.season_tree[2] || (1 - g.season.twig_width);
        if (p.model) {
          p.record.season = g.season;
          p.record.season.flush = age;
        }
        buffer.array.set([p.x, p.y, p.z, p.tile, p.r, p.h, p.top, +!p.model, ...g.color, p.leaves], 12 * i);
      }
      buffer.needsUpdate = true;
      paving.update(state, models);
      Object.assign(last, { climate, day, back });
    }
    function seek(camera, reach, climate, day, back, original) {
      forest.records = [];
      forest.placements = [];
      if (original) return;
      if (day !== last.day || back !== last.back || climate !== last.climate) update(climate, day, back);
      // Balanced and Fast start with branch sprays. Keep the 3D transition
      // beyond the end of the forest L1/L2 band even during Auto changes.
      const detail = ramp(reach, 1, 1.27);
      const [a, b] = uniforms.band.value = [(20 + 16 * detail) * reach, (31 + 24 * detail) * reach];
      for (const p of models) {
        const { x, y, z } = camera.position;
        const distance = Math.hypot(x - p.x, z - p.z, Math.max(0, y - p.y - p.top, p.y - y));
        if (distance >= b || !p.record.season.flush) continue;
        p.record.season.distant_fade = ramp(distance, a, b);
        forest.records.push(p.record);
        forest.placements.push(p);
      }
      return state;
    }
    return { mesh, seek, models, oldest: Math.max(...trees.map(p => p.flush)) };
  }
  return { forest, map, bind };
}
