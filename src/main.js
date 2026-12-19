import '../walk.css';
import { Renderer } from './three-renderer.js';
import { FrameQueue } from './gpu.js';
import { loadForest } from './recordings.js';
import { Walker, Timeline, setPose } from './walk.js';
import { FrameTimer, Quality, labels } from './quality.js';
import { Sound } from './sound.js';
import { Hud } from './hud.js';
import { benchmark } from './benchmark.js';
import shots from '../data/shots.json';

const options = new URLSearchParams(location.search);
const timed = options.has('bench');
const capture = options.has('capture');
const loading = document.querySelector('#loading');
const canvas = document.querySelector('#scene');
const message = document.querySelector('#load-text');
const progress = document.querySelector('#progress');
const retry = document.querySelector('#retry');
retry.onclick = () => location.reload();
let stopped = false;

function failed(error) {
  stopped = true;
  console.error(error);
  loading.hidden = false;
  loading.dataset.error = 'true';
  progress.hidden = true;
  message.textContent = error.message || String(error);
  retry.hidden = false;
  window.forest?.sound.context?.suspend();
}

function play(app) {
  const { renderer, walker, hud, sound, quality, clock } = app;
  const timer = new FrameTimer(renderer.gl);
  const queue = new FrameQueue(renderer.gl);
  let last = 0, time = 0, frames = 0, since = performance.now();
  let resize = false;
  window.addEventListener('resize', () => { resize = true; });
  document.addEventListener('visibilitychange', () => {
    last = 0;
    quality.reset();
    if (document.hidden) {
      sound.context?.suspend();
      hud.release();
    } else if (!sound.muted) sound.context?.resume();
  });

  function frame() {
    if (stopped) return;
    try {
      if (!document.hidden && queue.available()) {
        const now = performance.now();
        const delta = last ? (now - last) / 1000 : 0;
        last = now;
        time += Math.min(delta, 0.25);
        const measure = quality.mode === -1 || hud.showStats;
        const gpu = measure ? timer.start() : 0;
        if (resize || (!hud.paused && quality.sample(delta, gpu))) {
          app.resize();
          if (resize) quality.reset();
          if (hud.paused) hud.settings();
          resize = false;
        }
        if (!hud.paused) {
          clock.advance(Math.min(delta, 0.25));
          const dt = Math.min(delta, 0.075);
          sound.advance(dt, walker.advance(dt, clock.age));
        }
        renderer.render(walker.camera, clock.age, time, quality.reach, { controls: hud.visible });
        if (measure) timer.end();
        frames++;
        if (now - since > 500) {
          app.fps = frames * 1000 / (now - since);
          frames = 0;
          since = now;
        }
        hud.refresh();
        queue.finishFrame();
      }
      requestAnimationFrame(frame);
    } catch (error) {
      failed(error);
    }
  }
  frame();
}

async function loadTrees(path) {
  const url = URL.createObjectURL(new Blob([TREE_WORKER], { type: 'text/javascript' }));
  const pending = new Map();
  const worker = new Worker(url);
  try {
    const failed = new Promise((_, reject) => {
      worker.onerror = event => reject(Error(event.message || 'Tree worker failed'));
    });
    worker.onmessage = ({ data: { id, tree, error } }) => {
      const job = pending.get(id);
      pending.delete(id);
      if (error) job.reject(Error(error));
      else job.resolve(tree);
    };
    const decode = (bytes, species) => new Promise((resolve, reject) => {
      pending.set(species.id, { resolve, reject });
      worker.postMessage({ bytes, species, path }, [bytes.buffer]);
    });
    const forest = loadForest(PALETTE, value => { progress.value = value * 0.87; }, decode);
    return await Promise.race([forest, failed]);
  } finally {
    worker.terminate();
    URL.revokeObjectURL(url);
  }
}

async function main() {
  if (location.protocol === 'file:' && !globalThis.PUU_EMBEDDED) throw Error('Open this folder through a local HTTP server. The forest recordings are loaded over HTTP.');
  if (!window.DecompressionStream) throw Error('Use a browser with DecompressionStream support to open the forest recordings.');
  const gl = canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: false, powerPreference: 'high-performance',
    desynchronized: timed && options.has('desync')
  });
  if (!gl) throw Error('Forest Walk needs WebGL 2. Check that hardware acceleration is enabled in your browser.');
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    failed(Error('The graphics context was lost. Reload to return to the trailhead.'));
  });
  const path = options.get('tubes') === 'mesh' ? 'mesh' : 'shader';
  const forest = await loadTrees(path);
  forest.mixed = !options.has('even');
  message.textContent = 'Preparing the trail';
  await new Promise(requestAnimationFrame);
  const renderer = new Renderer(gl, forest, SHADERS, {
    omit: new Set((options.get('omit') || '').split(',').filter(Boolean)),
    cellOnly: options.has('cellOnly')
  });
  const walker = new Walker(forest);
  const chosen = options.get('quality');
  const quality = new Quality(labels.includes(chosen) ? chosen : timed || capture ? 'balanced' : 'auto');
  const clock = new Timeline();
  const sound = new Sound(timed || capture || options.has('mute'));
  function resize() {
    const scale = window.devicePixelRatio || 1;
    const width = Math.max(16, Math.round(innerWidth * scale));
    const height = Math.max(16, Math.round(innerHeight * scale));
    renderer.resize(width, height, quality.tier);
    walker.camera.aspect = width / height;
    walker.camera.updateProjectionMatrix();
  }
  resize();
  const app = { walker, renderer, quality, clock, sound, resize };
  const hud = app.hud = new Hud(app, !timed && !capture);
  if (!timed && options.has('tour')) {
    clock.seek(0);
    clock.toggle();
    walker.follow();
  }
  if (!timed && !capture && options.has('stats')) hud.action('show-stats');
  if (capture) {
    app.shots = shots;
    app.shoot = (name, age = shots[name][6]) => {
      const pose = shots[name];
      setPose(walker.camera, pose, 0, pose[7]);
      clock.seek(age);
      const stats = renderer.render(walker.camera, clock.age, 3.25, quality.reach, { controls: false });
      renderer.check(name);
      return stats;
    };
    const name = options.get('capture');
    app.shoot(Object.hasOwn(shots, name) ? name : 'trail-36');
  } else {
    document.querySelector('#hud').hidden = timed && renderer.omit.has('hud');
    hud.refresh();
    if (!timed) play(app);
  }
  progress.value = 1;
  loading.hidden = true;
  app.readyMs = performance.now();
  window.forest = app;
  if (timed) {
    document.querySelector('.brand span').textContent = 'Benchmark';
    document.querySelector('#hud').inert = true;
    document.querySelector('#result').addEventListener('cancel', event => event.preventDefault());
    app.result = await benchmark(app);
    hud.result(app.result);
  }
}
main().catch(failed);
