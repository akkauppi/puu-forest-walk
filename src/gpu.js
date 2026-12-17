// A fast requestAnimationFrame clock (especially uncapped Chromium) can get
// dozens of frames ahead of ANGLE. Use asynchronous WebGL sync objects to
// limit latency. Never spin in JS or read the framebuffer in the timed loop.
export class FrameQueue {
  pending = [];

  constructor(gl, depth = 2) {
    this.gl = gl;
    this.depth = depth;
  }

  available(limit = this.depth) {
    const { gl, pending } = this;
    while (pending.length >= limit) {
      const result = gl.clientWaitSync(pending[0], 0, 0);
      if (result === gl.TIMEOUT_EXPIRED) return false;
      if (result === gl.WAIT_FAILED) throw Error('GPU completion check failed');
      gl.deleteSync(pending.shift());
    }
    return true;
  }

  finishFrame() {
    const fence = this.gl.fenceSync(this.gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!fence) throw Error('Could not track the rendered frame');
    this.pending.push(fence);
    this.gl.flush();
  }
}
