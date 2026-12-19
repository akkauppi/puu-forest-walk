import { passTimer } from './pass-timer.js';
import { FrameQueue } from './gpu.js';
import { setPose } from './walk.js';
import { labels, quantile } from './quality.js';

const frames = 720;
const warmup = 45;
const next = () => new Promise(requestAnimationFrame);

export function summary(samples) {
  const values = [...samples].sort((a, b) => a - b);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return { fps: 1000 / mean, median: quantile(values, 0.50), p95: quantile(values, 0.95),
    p99: quantile(values, 0.99), over33: values.filter(t => t > 1000 / 30).length };
}

// Match forest/benchmark.gd, including instantiation of the full scene and
// UI updates. Use the same prerecorded poses in every GPU test to avoid
// measuring camera drift. Keep the movement simulation running as well.
export async function benchmark(app) {
  const { walker, renderer, clock, quality, hud } = app;
  const { world, placements } = renderer.forest;
  const { gl, tier } = renderer;
  const options = new URLSearchParams(location.search);
  const depth = Number(options.get('queue'));
  const queue = new FrameQueue(gl, [1, 2, 3].includes(depth) ? depth : undefined);
  const wait = async (limit) => {
    do { await next(); } while (!queue.available(limit));
  };
  const dt = world.length / (2.05 * frames);
  const samples = [], submitted = [], counts = [];
  let hidden = document.hidden, resized = false;
  const visibility = () => { if (document.hidden) hidden = true; };
  const resizedWindow = () => { resized = true; };
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('resize', resizedWindow);
  const totals = { calls: 0, triangles: 0, shoots: 0, shadowCalls: 0, shadowTriangles: 0 };
  const extent = [gl.drawingBufferWidth, gl.drawingBufferHeight];
  const draw = () => {
    const stats = renderer.render(walker.camera, clock.age, performance.now() / 1000, quality.reach);
    if (!renderer.omit.has('hud')) hud.refresh();
    queue.finishFrame();
    return stats;
  };
  let readyMs;
  walker.reset();
  if (options.has('inspect')) hud.select(placements[0]);
  for (let i = 0; i < warmup; i++) {
    await wait();
    draw();
    if (!i) window.forestReady = readyMs = performance.now();
  }
  walker.follow();
  clock.seek(0);
  clock.toggle();
  await wait(1);
  const timer = options.has('passes') && passTimer(renderer);
  const start = performance.now();
  let last = start;
  for (let i = 0; i < frames; i++) {
    const before = performance.now();
    clock.advance(60 / frames);
    walker.advance(dt, clock.age);
    setPose(walker.camera, world.route, i * 7);
    clock.age = world.route[i * 7 + 6];
    if (i === frames - 1) clock.playing = false;
    if (timer) timer.start();
    const stats = draw();
    if (timer) timer.end();
    submitted.push(performance.now() - before);
    for (const key of Object.keys(totals)) totals[key] += stats[key];
    counts.push([stats.triangles, stats.calls, stats.shoots]);
    await wait(i === frames - 1 ? 1 : queue.depth);
    const now = performance.now();
    samples.push(now - last);
    last = now;
  }
  document.removeEventListener('visibilitychange', visibility);
  window.removeEventListener('resize', resizedWindow);
  renderer.check('benchmark');
  if (hidden || resized || gl.isContextLost() || extent[0] !== gl.drawingBufferWidth || extent[1] !== gl.drawingBufferHeight) {
    throw Error('Benchmark interrupted by a hidden tab, resize or lost graphics context.');
  }
  const means = Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, v / frames]));
  const result = {
    engine: renderer.engine, adapter: renderer.adapter, quality: labels[tier], trees: placements.length,
    mixedAges: renderer.forest.mixed,
    window: extent, render: [renderer.world.width, renderer.world.height], msaa: renderer.msaa,
    inspect: !!hud.selected, queue: queue.depth, desynchronized: !!gl.getContextAttributes().desynchronized,
    shadow: renderer.shadow.width, omit: [...renderer.omit], cellOnly: renderer.cellOnly,
    warmup, frames, readyMs, ...summary(samples), ...means,
    submitMedianMs: quantile([...submitted], 0.5), samples, submitted, counts
  };
  if (timer) result.gpuMs = await timer.finish(frames);
  console.log(`Puu Forest Walk · WebGL 2 · ${result.quality} · ${result.frames} frames`);
  console.log(`Mean ${result.fps.toFixed(1)} fps, median ${result.median.toFixed(2)} ms, p95 ${result.p95.toFixed(2)} ms, p99 ${result.p99.toFixed(2)} ms`);
  return result;
}
