// Port of godot/forest/quality.gd. Display size, 3D resolution, MSAA and
// foliage distance are separate settings, including during Auto transitions.
export const labels = ['fast', 'balanced', 'high', 'ultra', 'max'];
export const reaches = [0.70, 1, 1.27, 1.58, 2.70];
export const pixels = [589824, 1440000, 3686400, 8294400, 21233664];
const supersample = [1, 1, 1.25, 2, 3.2];
const shadowSizes = [2048, 2048, 4096, 4096, 8192];
const samples = [0, 0, 2, 4, 4];
const autoCeiling = labels.indexOf('ultra');

export function targets(width, height, tier, limit = Infinity) {
  const scale = Math.min(supersample[tier], Math.sqrt(pixels[tier] / (width * height)),
    limit / width, limit / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    shadow: Math.min(shadowSizes[tier], limit), samples: samples[tier]
  };
}

export class Quality {
  auto = 1;
  mode = -1;
  previous = -1;
  gpuMs = 0;

  constructor(name = 'auto') { this.select(labels.indexOf(name)); }

  select(mode) {
    if (mode === 0 && this.mode !== 0) this.previous = this.mode;
    this.mode = mode;
    this.tier = mode < 0 ? this.auto : mode;
    this.reach = reaches[this.tier];
    this.reset();
  }

  toggleFast() { this.select(this.mode === 0 ? this.previous : 0); }

  reset() {
    this.wall = [];
    this.gpu = [];
    this.elapsed = this.hold = this.votes = 0;
    this.settle = 1;
  }

  sample(dt, gpu) {
    const valid = gpu > 0 && gpu < 500;
    if (valid) this.gpuMs = this.gpuMs ? 0.9 * this.gpuMs + 0.1 * gpu : gpu;
    if (this.mode !== -1 || dt <= 0 || dt > 0.5) return false;
    this.hold = Math.max(0, this.hold - dt);
    const target = reaches[this.tier];
    if (this.reach !== target) {
      this.reach += Math.sign(target - this.reach) * Math.min(0.006, dt * 0.2, Math.abs(target - this.reach));
      return false;
    }
    if (this.settle > 0) {
      this.settle -= dt;
      return false;
    }
    this.wall.push(dt * 1000);
    if (valid) this.gpu.push(gpu);
    this.elapsed += dt;
    if (this.elapsed < 1 || this.wall.length < 8) return false;
    const frame = quantile(this.wall, 0.70);
    const timed = this.gpu.length * 2 >= this.wall.length;
    const cost = timed ? quantile(this.gpu, 0.70) : frame;
    this.wall.length = this.gpu.length = 0;
    this.elapsed = 0;
    const slow = cost > (this.tier === 1 ? 25 : 19.5) || frame > 30;
    const spare = frame < 19.5 && cost < (timed ? 9.5 : 17.5);
    if (slow && this.tier > 0) this.votes = Math.min(0, this.votes) - (cost > 36 ? 2 : 1);
    else if (spare && this.tier < autoCeiling && this.hold <= 0) this.votes = Math.max(0, this.votes) + 1;
    else this.votes = 0;
    if (Math.abs(this.votes) < 2) return false;
    this.tier += Math.sign(this.votes);
    this.auto = this.tier;
    this.hold = this.votes < 0 ? (timed ? 18 : 60) : 0;
    this.settle = 0.65;
    this.votes = 0;
    return true;
  }
}

export function quantile(values, q) {
  return values.sort((a, b) => a - b)[Math.floor(values.length * q)];
}

// Poll disjoint timer queries from previous frames. A query must never block
// the main loop, and invalid samples must not drive automatic resolution.
export class FrameTimer {
  constructor(gl) {
    this.gl = gl;
    this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    this.queries = [];
  }

  start() {
    const { gl, ext, queries } = this;
    if (!ext) return 0;
    let ms = 0;
    if (gl.getParameter(ext.GPU_DISJOINT_EXT)) {
      for (const q of queries) gl.deleteQuery(q);
      queries.length = 0;
    }
    while (queries.length && gl.getQueryParameter(queries[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = queries.shift();
      ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(q);
    }
    if (queries.length < 8) {
      this.current = gl.createQuery();
      gl.beginQuery(ext.TIME_ELAPSED_EXT, this.current);
    }
    return ms;
  }

  end() {
    if (this.current) {
      this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);
      this.queries.push(this.current);
      this.current = null;
    }
  }
}
