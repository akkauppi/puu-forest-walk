// Diagnostic laps only. Switch queries at actual Three.js submissions, not
// while assembling the scene. The benchmark includes empty passes as zero.
export function passTimer({ gl, driver }) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if (!ext) throw Error('Per-pass timing requires EXT_disjoint_timer_query_webgl2');
  const pending = [];
  const totals = { shadows: 0, wood: 0, sprays: 0, shoots: 0, other: 0 };
  let current;
  function switchTo(pass) {
    if (pass === current) return;
    if (current) gl.endQuery(ext.TIME_ELAPSED_EXT);
    current = pass;
    if (pass) {
      const query = gl.createQuery();
      gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
      pending.push({ query, pass });
    }
  }
  function poll() {
    if (gl.getParameter(ext.GPU_DISJOINT_EXT)) throw Error('Disjoint GPU clock, repeat profiling lap');
    while (pending.length && gl.getQueryParameter(pending[0].query, gl.QUERY_RESULT_AVAILABLE)) {
      const { query, pass } = pending.shift();
      totals[pass] += gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(query);
    }
  }
  const submit = driver.renderBufferDirect;
  driver.renderBufferDirect = function (camera, scene, geometry, material, ...rest) {
    const name = material.name;
    switchTo(name.endsWith('Depth') ? 'shadows' : name.startsWith('bark') ? 'wood' :
      name.startsWith('crown') ? 'sprays' : ['projection', 'sprigs'].includes(name) ? 'shoots' : 'other');
    return submit.call(this, camera, scene, geometry, material, ...rest);
  };
  return {
    start() { poll(); switchTo('shadows'); },
    end() { switchTo(null); },
    async finish(frames) {
      driver.renderBufferDirect = submit;
      poll();
      while (pending.length) {
        await new Promise(requestAnimationFrame);
        poll();
      }
      return Object.fromEntries(Object.entries(totals).map(([name, ms]) => [name, ms / frames]));
    }
  };
}
