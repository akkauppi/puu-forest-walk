import { measure } from './recordings.js';
import { portraitSpan, treeAge } from './ages.js';
import { labels } from './quality.js';

const $ = id => document.getElementById(id);
const pressed = (element, value) => element.setAttribute('aria-pressed', String(value));
const show = (element, value) => { element.hidden = !value; };
const text = (element, value) => { if (element.textContent !== value) element.textContent = value; };
const icon = (element, id) => element.querySelector('use').setAttribute('href', '#' + id);
const title = mode => mode[0].toUpperCase() + mode.slice(1);
const movement = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
const commands = {
  KeyG: 'guide', KeyV: 'view', KeyR: 'home', KeyH: 'hide', KeyM: 'sound',
  Space: 'playback', KeyQ: 'prev', KeyE: 'next', Home: 'reset', End: 'last',
  F1: 'help', F2: 'fast', F3: 'show-stats', F11: 'full', Escape: 'escape', Tab: 'capture'
};

function rings() {
  const shape = [];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j <= 56; j++) {
      const a = 2 * Math.PI * j / 56, r = 4 + 5 * i + Math.sin(3 * a + 0.67 * i) * 0.93 + 0.54 * Math.cos(5 * a);
      shape.push((j ? 'L' : 'M') + (Math.cos(a) * r - 2 + i).toFixed(2) + ' ' + (Math.sin(a) * r * 1.06).toFixed(2));
    }
  }
  $('mark').innerHTML = '<path d="' + shape.join('') + 'M4 -4L16 -14"/>';
}

export class Hud {
  visible = true;
  showStats = false;
  selected = null;
  last = {};
  ticks = [];

  constructor(app, interactive) {
    this.app = app;
    rings();
    for (let i = 0; i <= 60; i += 10) {
      const tick = document.createElement('span');
      tick.style.left = (i / 60 * 100) + '%';
      tick.textContent = i;
      document.querySelector('.ticks').appendChild(tick);
      this.ticks.push(tick);
    }
    this.engine = 'Three.js r128';
    document.title += ' · ' + this.engine;
    $('adapter').textContent = this.engine + ' · ' + app.renderer.adapter;
    $('full').disabled = !document.fullscreenEnabled;
    if (interactive) this.events();
  }

  get paused() { return $('settings').open; }

  setQuality(mode) {
    const { quality, resize } = this.app;
    if (mode === 'fast') quality.toggleFast();
    else quality.select(mode);
    resize();
    this.settings();
  }

  settings() {
    const { quality, renderer } = this.app;
    const label = title(labels[quality.tier]);
    for (const button of document.querySelectorAll('[data-mode]')) pressed(button, Number(button.dataset.mode) === quality.mode);
    pressed($('show-stats'), this.showStats);
    const msaa = renderer.msaa ? ' · ' + renderer.msaa + '× MSAA' : '';
    const prefix = quality.mode === -1 ? 'Auto is using ' + label + ' · ' : '';
    text($('current'), prefix + renderer.world.width + ' × ' + renderer.world.height + msaa + ' · ' +
      (quality.reach * 3.92).toFixed(2) + ' m leaf detail');
    text($('full'), document.fullscreenElement ? 'Exit full screen' : 'Full screen');
  }

  menu(open) {
    show($('speeds'), open);
    $('speed').setAttribute('aria-expanded', String(open));
  }

  select(tree) {
    const { walker, clock } = this.app;
    this.selected = tree;
    show($('card'), !!tree);
    show($('pin'), !!tree);
    if (!tree) return;
    const { info } = tree.record;
    $('card').classList.toggle('left', walker.marker(tree, clock.age).x > 0);
    text($('species'), info.label);
    text($('latin'), info.scientificName + ' · Seed ' + info.seed);
    const span = portraitSpan(tree);
    $('scale').replaceChildren();
    for (let i = 0; i < Math.floor(span * 0.91); i += span > 13 ? 5 : 2) {
      const line = document.createElement('span');
      line.style.top = (93 - 100 * i / span) + '%';
      line.textContent = i + ' m';
      $('scale').appendChild(line);
    }
  }

  action(command) {
    const { walker, clock, sound } = this.app;
    if (command !== 'speed' && command !== 'escape') this.menu(false);
    switch (command) {
      case 'playback': clock.toggle(); break;
      case 'prev': clock.step(-1); break;
      case 'next': clock.step(1); break;
      case 'reset': clock.seek(0); break;
      case 'last': clock.seek(60); break;
      case 'guide': walker.follow(); break;
      case 'view': walker.view(); break;
      case 'sound': sound.toggle(); break;
      case 'home':
        walker.reset();
        this.select(null);
        $('settings').close();
        break;
      case 'hide':
      case 'restore':
        this.visible = !this.visible;
        show($('hud'), this.visible);
        show($('restore'), !this.visible && matchMedia('(pointer:coarse)').matches);
        break;
      case 'help':
        if (this.paused) $('settings').close();
        else {
          document.exitPointerLock?.();
          if (!this.visible) this.action('restore');
          this.settings();
          this.release();
          $('settings').showModal();
        }
        break;
      case 'resume': $('settings').close(); break;
      case 'clear': this.select(null); break;
      case 'speed': this.menu($('speeds').hidden); break;
      case 'reverse': clock.reverse = !clock.reverse; break;
      case 'fast': this.setQuality('fast'); break;
      case 'show-stats':
        this.showStats = !this.showStats;
        show($('stats'), this.showStats);
        this.settings();
        this.stats(true);
        break;
      case 'full':
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.().catch(() => this.settings());
        break;
      case 'capture':
        if (document.pointerLockElement) document.exitPointerLock();
        else $('scene').requestPointerLock?.()?.catch(() => {});
        break;
      case 'escape':
        if (this.paused) $('settings').close();
        else if (!$('speeds').hidden) this.menu(false);
        else if (document.pointerLockElement) document.exitPointerLock();
        else if (!this.visible) this.action('restore');
        else if (this.selected) this.select(null);
        else this.action('help');
        break;
    }
  }

  release() {
    this.app.walker.keys.clear();
    this.app.walker.stick.set(0, 0);
    $('stick').firstElementChild.style.transform = '';
    this.drag = null;
  }

  events() {
    const { walker, clock, sound, quality } = this.app;
    const scene = $('scene');
    // Keep Tab available for keyboard navigation until a pointer has
    // actually engaged the canvas. Right click always toggles capture.
    let engaged = false;
    const unlock = event => {
      if (!sound.context && !sound.muted && !event.target.closest('#sound')) sound.start();
    };
    document.addEventListener('keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      unlock(event);
      const code = event.code, control = event.target.closest('button,input');
      if (code === 'Tab' && (!engaged || control || this.paused || event.shiftKey || !scene.requestPointerLock)) {
        engaged = false;
        return;
      }
      if (code === 'Space' && control) return;
      if (event.target === $('age') && ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(code)) return;
      if (this.paused && !['Escape', 'F1', 'F2', 'F11'].includes(code)) return;
      if (movement.has(code)) walker.keys.add(code);
      else if (!commands[code]) return;
      else if (!event.repeat || code === 'KeyQ' || code === 'KeyE') this.action(commands[code]);
      event.preventDefault();
    });
    document.addEventListener('keyup', e => walker.keys.delete(e.code));
    document.addEventListener('pointerdown', e => {
      unlock(e);
      if (!$('speeds').hidden && !e.target.closest('.rates')) this.menu(false);
    });
    document.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.mode) this.setQuality(Number(button.dataset.mode));
      else if (button.dataset.rate) {
        clock.rate = Number(button.dataset.rate);
        this.menu(false);
      } else this.action(button.id || 'resume');
      if (event.detail) button.blur();
    });
    $('settings').addEventListener('click', e => {
      const rect = $('settings').getBoundingClientRect();
      if (e.target === $('settings') && (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom)) $('settings').close();
    });
    $('settings').addEventListener('close', () => { quality.reset(); scene.focus(); });
    document.addEventListener('fullscreenchange', () => this.settings());
    window.addEventListener('blur', () => {
      this.release();
      this.menu(false);
      document.exitPointerLock?.();
    });
    scene.addEventListener('contextmenu', e => e.preventDefault());
    scene.addEventListener('pointerdown', e => {
      if (this.paused) return;
      engaged = true;
      if (e.button === 2) { this.action('capture'); return; }
      if (e.button !== 0) return;
      if (document.pointerLockElement) { this.select(walker.pick(0, 0, clock.age)); return; }
      scene.setPointerCapture(e.pointerId);
      this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, prevX: e.clientX, prevY: e.clientY, moved: false };
    });
    document.addEventListener('pointerlockchange', () => {
      this.drag = null;
      show($('reticle'), !!document.pointerLockElement);
    });
    scene.addEventListener('pointermove', e => {
      if (document.pointerLockElement) { walker.look(e.movementX, e.movementY); return; }
      const drag = this.drag;
      if (drag?.id !== e.pointerId) return;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 3) drag.moved = true;
      if (drag.moved) walker.look(e.clientX - drag.prevX, e.clientY - drag.prevY);
      drag.prevX = e.clientX;
      drag.prevY = e.clientY;
    });
    scene.addEventListener('pointerup', e => {
      const drag = this.drag;
      if (drag?.id !== e.pointerId) return;
      if (!drag.moved) this.select(walker.pick(2 * drag.x / innerWidth - 1, 1 - 2 * drag.y / innerHeight, clock.age));
      this.drag = null;
    });
    scene.addEventListener('pointercancel', () => { this.drag = null; });
    const slider = $('age');
    const tooltip = event => {
      const rect = slider.getBoundingClientRect();
      const f = Math.max(0, Math.min(1, (event.clientX - rect.left - 9) / (rect.width - 18)));
      text($('bubble'), (f * 60).toFixed(1));
      $('bubble').style.left = f * 100 + '%';
      show($('bubble'), true);
    };
    slider.addEventListener('pointermove', tooltip);
    slider.addEventListener('pointerdown', tooltip);
    slider.addEventListener('pointerleave', () => show($('bubble'), false));
    slider.addEventListener('pointerup', () => { slider.blur(); show($('bubble'), false); });
    slider.addEventListener('input', () => clock.seek(slider.valueAsNumber));
    document.querySelector('.timeline').addEventListener('wheel', e => {
      e.preventDefault();
      clock.step(e.deltaY > 0 ? -1 : 1);
    }, { passive: false });
    const stick = $('stick');
    const move = e => {
      if (!stick.hasPointerCapture(e.pointerId)) return;
      const rect = stick.getBoundingClientRect();
      walker.stick.set(e.clientX - rect.left - rect.width / 2, e.clientY - rect.top - rect.height / 2).divideScalar(30).clampLength(0, 1);
      stick.firstElementChild.style.transform = `translate(${walker.stick.x * 26}px, ${walker.stick.y * 26}px)`;
    };
    stick.addEventListener('pointerdown', e => { stick.setPointerCapture(e.pointerId); move(e); });
    stick.addEventListener('pointermove', move);
    stick.addEventListener('lostpointercapture', () => {
      walker.stick.set(0, 0);
      stick.firstElementChild.style.transform = '';
    });
  }

  stats(force = false) {
    const { renderer: r, quality: q, fps } = this.app;
    if (!this.showStats || (!force && performance.now() - this.lastStats < 400)) return;
    this.lastStats = performance.now();
    const name = (q.mode === -1 ? 'Auto · ' : '') + title(labels[q.tier]);
    text($('resolution'), `${name} · ${r.world.width} × ${r.world.height} · ${r.forest.placements.length} trees`);
    const gpu = q.gpuMs ? ` · ${q.gpuMs.toFixed(1)} ms GPU` : '';
    text($('timing'), `${Math.round(fps || 0)} fps${gpu} · ${r.stats?.calls || 0} draws`);
    $('stats').classList.toggle('left', !!this.selected && !$('card').classList.contains('left'));
  }

  inspect() {
    const { renderer, walker, clock } = this.app;
    const tree = this.selected;
    const age = treeAge(tree.record, clock.age);
    const point = walker.marker(tree, clock.age);
    show($('pin'), age > 0 && Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z)) <= 1);
    $('pin').style.left = (point.x + 1) * 50 + '%';
    $('pin').style.top = (1 - point.y) * 50 + '%';
    if (tree === this.last.tree && age === this.last.treeAge) return;
    this.last.tree = tree;
    this.last.treeAge = age;
    const start = tree.record.planted ?? 0;
    const steps = Math.floor(age);
    const label = steps < 1 ? '<1 flush' : steps === 1 ? '1 flush' : steps + ' flushes';
    text($('tree-age'), age > 0
      ? `Age ${label} · Planted at ${start}`
      : `Starts growing at flush ${start}`);
    text($('height'), (tree.scale * measure(tree.record, age, 'height')).toFixed(1) + ' m');
    text($('diameter'), (tree.scale * 200 * measure(tree.record, age, 'radius')).toFixed(1) + ' cm');
    text($('shoots'), String(tree.record.info.metrics[Math.floor(age)].shoots));
    renderer.inspect(tree, $('tree'));
  }

  refresh() {
    if (!this.visible) return;
    const { walker, clock, sound } = this.app;
    const { age, playing, reverse, rate } = clock;
    const { last } = this;
    if (age !== last.age) {
      text($('flush'), String(Math.floor(age)).padStart(2, '0'));
      $('age').value = age;
      $('age').parentElement.style.setProperty('--progress', 100 * age / 60 + '%');
      if (Math.floor(age / 10) !== Math.floor(last.age / 10)) {
        this.ticks.forEach((tick, i) => tick.classList.toggle('past', 10 * i <= age));
      }
      last.age = age;
    }
    if (playing !== last.playing || reverse !== last.reverse || rate !== last.rate) {
      const button = $('playback');
      icon(button, playing ? 'pause' : 'play');
      button.querySelector('svg').style.transform = reverse && !playing ? 'scaleX(-1)' : '';
      const label = playing ? 'Pause growth' : 'Play growth';
      button.setAttribute('aria-label', label);
      button.title = label + ' (Space)';
      text($('speed').querySelector('span'), (reverse ? '−' : '') + rate + '×');
      for (const item of document.querySelectorAll('[data-rate]')) pressed(item, Number(item.dataset.rate) === rate);
      pressed($('reverse'), reverse);
      Object.assign(last, { playing, reverse, rate });
    }
    if (walker.guided !== last.guided || walker.raised !== last.raised) {
      for (const [id, active, label] of [['guide', walker.guided, walker.guided ? 'Stop walking' : 'Follow trail'],
        ['view', walker.raised, walker.raised ? 'Ground view' : 'Canopy view']]) {
        const button = $(id);
        pressed(button, active);
        text(button.querySelector('span'), label);
        button.setAttribute('aria-label', label);
        button.title = label + (id === 'guide' ? ' (G)' : ' (V)');
      }
      last.guided = walker.guided;
      last.raised = walker.raised;
    }
    if (sound.muted !== last.muted || sound.failed !== last.failed) {
      icon($('sound'), sound.muted ? 'quiet' : 'volume');
      const label = sound.failed ? 'Sound unavailable' : sound.muted ? 'Enable sound' : 'Mute sound';
      $('sound').title = label + ' (M)';
      $('sound').setAttribute('aria-label', label);
      $('sound').disabled = !!sound.failed;
      last.muted = sound.muted;
      last.failed = sound.failed;
    }
    if (this.selected) this.inspect();
    this.stats();
  }

  result(data) {
    text($('result-details'), `${this.engine} · ${title(data.quality)} · ${data.render.join(' × ')} · ${data.frames} frames`);
    $('download').download = 'puu-' + data.engine + '-' + data.quality + '.json';
    text($('fps'), data.fps.toFixed(1));
    text($('median'), data.median.toFixed(2) + ' ms');
    text($('p95'), data.p95.toFixed(2) + ' ms');
    $('download').href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    $('result').showModal();
  }
}
