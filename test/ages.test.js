import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { plantingAt, portraitSpan, treeAge } from '../src/ages.js';
import { gather, prepare } from '../src/geometry.js';
import { loadForest, measure } from '../src/recordings.js';
import { Timeline, Walker } from '../src/walk.js';

// Use the shipped world, recordings and culling code. Only GPU uploads are
// stubbed so these checks run without a browser or graphics adapter.
const read = file => readFileSync(new URL('../data/' + file, import.meta.url));
const palette = JSON.parse(read('species.json'));
const files = ['world', 'surface', 'bark', 'floor', ...Object.keys(palette)];
globalThis.PUU_EMBEDDED = Object.fromEntries(files.map(name => [name + '.puu', read(name + '.puu').toString('base64')]));
const forest = await loadForest(palette, () => {});
delete globalThis.PUU_EMBEDDED;
const originals = forest.records;
forest.mixed = true;
const assets = prepare({ getExtension() {} }, forest, {
  Mesh: class {}, table: data => data, texture: (_, data) => data, poseTexture: (_, data) => data
});

test('every species has several ages, with one recording and one draw group per planting date', () => {
  const { age } = new Timeline();
  const starts = new Set();
  for (const [kind, original] of originals.entries()) {
    const groups = new Map();
    for (const tree of forest.placements.filter(p => p.kind === kind)) {
      const { record } = tree;
      const start = plantingAt(tree.x, tree.z);
      assert.equal(record.planted, start);
      assert.ok(treeAge(record, age) > 0);
      assert.equal(record.gpu.wood, original.gpu.wood);
      assert.equal(record.gpu.shoots, original.gpu.shoots);
      if (groups.has(start)) assert.equal(record, groups.get(start));
      groups.set(start, record);
      starts.add(start);
    }
    assert.ok(groups.size > 1);
    assert.equal(new Set([...groups.values()].map(r => r.gpu.shadow)).size, groups.size);
  }
  assert.deepEqual([...starts].sort((a, b) => a - b), [0, 6, 15, 26, 37, 45]);
  assert.ok(forest.records.length <= originals.length * starts.size);
});

test('rewinding a late planting hides the tree and its shadow and restores its own shoot chunk on replay', () => {
  const tree = forest.placements.find(p => p.record.planted === 45);
  const record = tree.record;
  const planes = Array(6).fill({ normal: { x: 0, y: 1, z: 0 }, constant: 1000 });
  const subset = { ...forest, placements: [tree], records: [record] };
  for (const flush of [60, 49.75, 45, 0, 44.9, 45.25, 49.75, 60]) {
    const near = gather(subset, assets, planes, planes, tree, flush, 1, new Set(['plants']));
    const age = Math.max(0, flush - 45);
    assert.equal(record.flush, age);
    assert.equal(record.chunk, record.chunks[Math.floor(age / record.info.sprigStep)]);
    assert.equal(near.length, Number(age > 0));
    assert.equal(record.gpu.shadow.count, near.length);
    assert.equal(record.gpu.levels[0].main.count, near.length);
  }
});

test('a tree can only be picked or block the walker after it starts growing', () => {
  const tree = forest.placements.find(p => p.record.planted === 45);
  const walker = new Walker({ world: { ...forest.world, rocks: [] }, placements: [tree] });
  walker.feet.set(tree.x, tree.z);
  walker.avoid(45);
  assert.equal(walker.feet.x, tree.x);
  walker.avoid(48);
  const gap = 0.26 + measure(tree.record, 3, 'radius') * tree.scale * 1.2;
  assert.ok(Math.abs(walker.feet.x - tree.x - gap) < 1e-6);
  walker.camera.position.set(tree.x, tree.y + 1, tree.z + 3);
  walker.camera.updateMatrixWorld();
  const { x, y } = walker.marker(tree, 48);
  assert.equal(walker.pick(x, y, 48), tree);
  assert.equal(walker.pick(x, y, 45), null);
});

test('the two trailhead pines open at 3 and 48 flushes and fit their own portrait scales', () => {
  const { age } = new Timeline();
  const pines = forest.placements.filter(tree => tree.record.info.id === 'pinus-sylvestris');
  for (const [x, openingAge] of [[-1.85, 3], [2.45, 48]]) {
    const tree = pines.find(p => Math.abs(p.x - x) < 0.001 && Math.abs(p.z) < 6);
    assert.equal(treeAge(tree.record, age), openingAge);
    const height = measure(tree.record, openingAge + 60 - age, 'height');
    assert.equal(portraitSpan(tree), (height + 2) * tree.scale * 1.11);
  }
});

test('root shading follows planting dates and preserves the baked rock and root strengths', () => {
  const map = assets.contacts, { contacts } = forest.world;
  for (let i = 0; i < contacts.length; i += 2) {
    assert.equal(map[2 * i], contacts[i]);
    assert.equal(map[2 * i + 1], contacts[i + 1]);
  }
  for (const { x, z, record } of forest.placements) {
    const k = 4 * (Math.round(4 * z + 255.5) * 512 + Math.round(4 * x + 255.5));
    assert.ok(Math.abs(60 * map[k + 2] / map[k] - record.planted) < 0.2);
  }
});

test('the even-aged walk and Esplanadi keep their existing clocks', () => {
  assert.equal(treeAge({}, 31.5), 31.5);
  assert.equal(treeAge({ season: { flush: 0 } }, 31.5), 0);
  assert.equal(treeAge({ season: { flush: 12.5 } }, 31.5), 12.5);
});
