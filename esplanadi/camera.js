import { PerspectiveCamera } from 'three';
import shots from './shots.json';
import { clamp, route } from './park.js';

export function navigation(canvas, ground) {
  const camera = new PerspectiveCamera(60, 1, .15, 2400);
  camera.rotation.order = 'YXZ';
  const selector = document.querySelector('#mode'), pad = document.querySelector('#move');
  const keys = new Set();
  for (const { id, title } of shots) selector.querySelector('optgroup').append(new Option(title, id));
  let time = 0;
  function pose([eye, target]) {
    camera.position.fromArray(eye);
    camera.lookAt(...target);
  }
  function follow(t, walk) { pose(route(t, walk, ground)); }
  function select(mode) {
    selector.value = mode;
    const shot = shots.find(s => s.id === mode);
    if (shot) pose([shot.eye, shot.target]);
    if (mode === 'tour') follow(time = 0);
    if (mode === 'walk') follow(0, true);
    pad.hidden = mode !== 'walk' && mode !== 'fly';
    for (const key of ['KeyE','KeyQ']) pad.querySelector('[data-key=' + key + ']').hidden = mode === 'walk';
  }
  selector.onchange = () => select(selector.value);
  const free = () => { if (selector.value !== 'walk' && selector.value !== 'fly') select('fly'); };
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog').open) return;
    if (/^Key[WASDEQ]$/.test(e.code)) free();
    keys.add(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  for (const button of pad.children) {
    button.onpointerdown = e => { button.setPointerCapture(e.pointerId); keys.add(button.dataset.key); };
    button.onlostpointercapture = () => keys.delete(button.dataset.key);
  }
  let x, y;
  canvas.onpointerdown = e => {
    free();
    canvas.setPointerCapture(e.pointerId);
    x = e.clientX; y = e.clientY;
  };
  canvas.onpointermove = e => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    camera.rotation.y -= (e.clientX - x) * .004;
    camera.rotation.x = clamp(camera.rotation.x - (e.clientY - y) * .004, -1.53, 1.53);
    x = e.clientX; y = e.clientY;
  };
  function advance(dt) {
    if (selector.value === 'tour') return follow(time = (time + dt / 128) % 1);
    const walk = selector.value === 'walk';
    if (!walk && selector.value !== 'fly') return;
    const speed = (walk ? 2 : 12) * dt * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 3 : 1);
    const axis = (p, n) => speed * (keys.has('Key' + p) - keys.has('Key' + n));
    const a = camera.rotation.y, f = axis('W', 'S'), r = axis('D', 'A');
    const pos = camera.position;
    pos.x += r * Math.cos(a) - f * Math.sin(a);
    pos.z -= r * Math.sin(a) + f * Math.cos(a);
    if (walk) {
      // Stay on the reconstructed park strip and outside the monument.
      pos.x = clamp(pos.x, -390, -112);
      pos.z = clamp(pos.z, -pos.x * .05 - 23, -pos.x * .05 + 23);
      const dx = pos.x + 211.6, dz = pos.z - 10.8, d = Math.hypot(dx, dz);
      if (d < 2.6) {
        pos.x = -211.6 + (d ? dx / d : 1) * 2.6;
        pos.z = 10.8 + (d ? dz / d : 0) * 2.6;
      }
    } else {
      pos.x = clamp(pos.x, -950, 146);
      pos.z = clamp(pos.z, -253, 243);
    }
    const floor = ground(pos.x, pos.z);
    pos.y = walk ? floor + 1.68 : clamp(pos.y + axis('E', 'Q'), floor + 1, 330);
  }
  select('tour');
  return { camera, select, advance, follow };
}
