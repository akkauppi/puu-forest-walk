import './player.css';
import { Group, Scene, WebGLRenderer } from 'three';
import { Renderer } from '../src/three-renderer.js';
import { FrameQueue } from '../src/gpu.js';
import { FrameTimer, Quality, labels } from '../src/quality.js';
import { weather } from './seasons.js';
import { groundAt } from './park.js';
import { navigation } from './camera.js';
import { loadCity, partition } from './city.js';
import { loadTrees } from './trees.js';
import { particles } from './particles.js';
import { paving } from './paving.js';
import y12 from './weather/2012.json';
import y17 from './weather/2017.json';
import y19 from './weather/2019.json';
import presets from './tree-presets.json';

const el = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const capture = query.has('capture');
const quality = new Quality(query.get('quality') ?? (capture ? 'balanced' : 'auto'));
const canvas = document.querySelector('canvas'), status = el('status');
const climates = [y12, y17, y19].map(weather);
let climate = climates[0], day = +el('day').value, back = 0, playing = false, growing = false;
let original = false, stopped = false;
const times = {};

function error(e) {
  stopped = true;
  status.hidden = false;
  status.textContent = window.parkError = e.message;
  console.error(e);
}
function controls(hidden) {
  for (const tag of ['header','footer']) document.querySelector(tag).hidden = hidden;
  el('show').hidden = !hidden || capture;
}
function buttons() {
  el('play').textContent = playing ? 'Pause' : 'Play one year';
  el('grow').textContent = growing ? 'Pause' : 'Grow';
}
function readout() {
  const date = new Date(climate.start + day * 86400000);
  el('date').textContent = date.toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
  el('day').value = day;
  el('age').value = -back;
  el('ageText').textContent = back ? '−' + back.toFixed(1) + ' years' : 'Register size';
  el('snow').textContent = Math.round(climate.at(day).depth) + ' cm snow';
}
function setup(resize) {
  controls(capture);
  el('hide').onclick = () => controls(true);
  el('show').onclick = () => controls(false);
  el('info').onclick = () => document.querySelector('dialog').showModal();
  addEventListener('keydown', e => {
    if (e.code === 'KeyH' && !document.querySelector('dialog').open) controls(el('show').hidden);
  });
  for (const label of labels) el('quality').add(new Option(label[0].toUpperCase() + label.slice(1), label));
  el('quality').value = labels[quality.mode] ?? 'auto';
  el('quality').onchange = e => { quality.select(labels.indexOf(e.target.value)); resize(); };
  el('year').onchange = e => {
    const date = new Date(climate.start + day * 86400000);
    climate = climates.find(c => c.year === +e.target.value);
    const m = date.getUTCMonth() + 1;
    day = climate.index(climate.year + Number(m < 7), m, date.getUTCDate()) + day % 1;
    el('day').max = climate.length - .01;
    readout();
  };
  el('day').oninput = e => {
    day = +e.target.value;
    playing = false;
    el('play').dataset.resume = 'no';
    buttons();
    readout();
  };
  el('age').oninput = e => { back = -e.target.value; growing = false; buttons(); readout(); };
  el('grow').onclick = () => {
    if (!back) back = -el('age').min;
    growing = !growing;
    buttons();
    readout();
  };
  el('play').onclick = () => {
    if (!playing && (day >= +el('day').max || el('play').dataset.resume !== 'yes')) day = 0;
    el('play').dataset.resume = playing ? 'yes' : 'no';
    playing = !playing;
    buttons();
    readout();
  };
  addEventListener('resize', resize);
  readout();
}
function advance(dt) {
  if (!playing && !growing) return;
  if (playing) {
    day = Math.min(+el('day').max, day + dt * 5);
    if (day >= +el('day').max) playing = false;
  }
  if (growing) {
    back = Math.max(0, back - dt * 3);
    if (!back) growing = false;
  }
  readout();
  buttons();
}

async function start() {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) throw Error('Enable WebGL 2 and reload to visit Esplanadi.');
  canvas.addEventListener('webglcontextlost', () => error(Error('Graphics context lost. Reload to try again.')));
  const driver = new WebGLRenderer({ canvas, context: gl, alpha: false });
  driver.setClearColor(0xc4d6e5);
  const city = new Scene(), ring = new Group(), old = new Group();
  let renderer, map, trees, surface, comparison;
  const nav = navigation(canvas, (x, z) => map ? groundAt(map, x, z) : 5);
  const { camera } = nav;
  function resize() {
    const w = Math.round(innerWidth * devicePixelRatio), h = Math.round(innerHeight * devicePixelRatio);
    if (renderer) renderer.resize(w, h, quality.tier);
    else driver.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  setup(resize);
  resize();
  let state, flakes, leaves, season;
  function draw(clock = 3.25) {
    if (!renderer) return driver.render(city, camera);
    state = trees.seek(camera, quality.reach, climate, day, back, original);
    return renderer.render(camera, 0, clock, quality.reach, { controls: false });
  }
  function background(r) {
    if (!original) {
      if (!city.userData.prepared) {
        surface.apply(city);
        surface.apply(ring);
        city.userData.prepared = true;
      }
      r.scene.add(trees.mesh);
      flakes(r, true, state.snowfall);
      leaves(r, false, state.leaves);
    }
    r.scene.add(original ? old : city, ring);
    r.add(r.screen, 'sky', { grain: r.assets.grain, plain_horizon: true, city_horizon: true });
  }
  async function toggle() {
    if (el('old').checked) {
      if (!comparison) {
        status.textContent = 'Loading the 2017 mesh…';
        status.hidden = false;
        comparison = loadCity(driver, old, camera, () => {}, 'original', ['original']);
      }
      await comparison;
      old.updateMatrixWorld(true);
      status.hidden = true;
    }
    if (el('old').checked !== original) {
      original = !original;
      if (original) {
        season = surface.shared.season.value;
        surface.shared.season.value = [0, 0, 0, 0];
      } else surface.shared.season.value = season;
    }
    if (original) { playing = growing = false; buttons(); }
    for (const id of ['day','play','age','grow','year']) el(id).disabled = original;
    draw();
  }
  const queue = new FrameQueue(gl), timer = new FrameTimer(gl);
  let last, elapsed = 0, dirty = true;
  function tick(now) {
    if (stopped) return;
    try {
      if ((dirty || renderer) && !document.hidden && queue.available()) {
        const delta = last ? (now - last) / 1000 : 0;
        last = now;
        const dt = Math.min(delta, .1);
        const gpu = timer.start();
        if (renderer && quality.sample(delta, gpu)) resize();
        if (renderer && !document.querySelector('dialog').open) {
          nav.advance(dt);
          advance(dt);
        }
        draw(elapsed += dt);
        dirty = false;
        timer.end();
        queue.finishFrame();
      }
      requestAnimationFrame(tick);
    } catch (e) { error(e); }
  }
  let loading;
  if (!capture) requestAnimationFrame(tick);
  await loadCity(driver, city, camera, (set, done, cell) => {
    if (cell) {
      if (set === 'ring') ring.add(cell);
      if (set === 'near') partition(cell);
      cell.updateMatrixWorld(true);
      dirty = true;
      if (!times.first) {
        draw();
        times.first = performance.now();
      }
    }
    if (done) {
      draw();
      times[set] = performance.now();
      if (set === 'coarse') {
        loading = loadTrees();
        status.textContent = 'Loading detail and trees…';
      }
    }
  });
  const assets = await loading;
  map = assets.map;
  assets.forest.background = background;
  renderer = new Renderer(gl, assets.forest, SHADERS, { driver, omit: new Set(['plants', 'shafts']) });
  resize();
  surface = paving(renderer, map);
  trees = assets.bind(renderer, surface);
  const core = new Set(trees.models.map(p => p.genus));
  for (const genus of Object.keys(presets)) {
    if (!presets[genus].standIn || genus === '*') continue;
    const li = document.createElement('li');
    li.textContent = genus + ' → ' + presets[genus].preset;
    el(core.has(genus) ? 'substitutions' : 'outer').append(li);
  }
  flakes = particles([]);
  leaves = particles(trees.models);
  el('age').min = -trees.oldest - 1;
  el('old').disabled = false;
  el('old').onchange = () => toggle().catch(error);
  status.hidden = true;
  nav.select(query.get('view') ?? el('mode').value);
  draw();
  renderer.check('loaded');
  times.ready = performance.now();
  window.park = { renderer, nav, trees, times, surface, toggle, draw, get climate() { return climate; },
    shoot(view, d) { nav.select(view); day = d; return draw(); } };
}
start().catch(error);
