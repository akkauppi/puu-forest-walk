import { PerspectiveCamera, Ray, Vector2, Vector3 } from './three.js';
import { measure } from './recordings.js';
import { treeAge } from './ages.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = x => x * x * (3 - 2 * x);
// Catmull–Rom interpolation through four samples of the terrain grid.
function cubic(a, b, c, d, t) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

const speed = 2.05;
const pitch = -0.045;
const eye = 1.63;

export class Timeline {
  age = 48;
  playing = false;
  reverse = false;
  rate = 1;

  seek(value) {
    this.playing = false;
    this.age = clamp(value, 0, 60);
  }

  step(direction) { this.seek(direction > 0 ? Math.floor(this.age + 1) : Math.ceil(this.age - 1)); }

  toggle() {
    this.playing = !this.playing;
    if (this.playing && !this.reverse && this.age >= 60) this.age = 0;
    if (this.playing && this.reverse && this.age <= 0) this.age = 60;
  }

  advance(dt) {
    // The first browser frame and the first frame after tab restore have
    // zero elapsed time. Do not stop a newly started tour at flush zero.
    if (!this.playing || dt <= 0) return;
    this.age = clamp(this.age + dt * this.rate * (this.reverse ? -1 : 1), 0, 60);
    if (this.age <= 0 || this.age >= 60) this.playing = false;
  }
}

// Godot bakes a curve to line segments of unequal length. Binary search by
// travelled metres rather than stepping one segment at a time around bends.
class Trail {
  constructor({ path, length }) {
    this.path = path;
    this.length = length;
    this.offsets = new Float64Array(path.length / 2);
    let distance = 0;
    for (let i = 2; i < path.length; i += 2) {
      distance += Math.hypot(path[i] - path[i - 2], path[i + 1] - path[i - 1]);
      this.offsets[i / 2] = distance;
    }
    for (let i = 1; i < this.offsets.length; i++) this.offsets[i] *= length / distance;
  }

  closest(point) {
    let best = Infinity, at = 0;
    const { path, offsets } = this;
    for (let i = 0; i + 2 < path.length; i += 2) {
      const dx = path[i + 2] - path[i], dz = path[i + 3] - path[i + 1];
      const px = point.x - path[i], pz = point.y - path[i + 1];
      const t = clamp((px * dx + pz * dz) / (dx * dx + dz * dz), 0, 1);
      const d = (px - t * dx) ** 2 + (pz - t * dz) ** 2;
      if (d < best) {
        best = d;
        at = lerp(offsets[i / 2], offsets[i / 2 + 1], t);
      }
    }
    return at;
  }

  sample(metres, target) {
    const { path, offsets, length } = this;
    const d = metres % length;
    let a = 0, b = offsets.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (d < offsets[m]) b = m;
      else a = m;
    }
    const t = (d - offsets[a]) / (offsets[b] - offsets[a]);
    return target.set(lerp(path[2 * a], path[2 * b], t), lerp(path[2 * a + 1], path[2 * b + 1], t));
  }
}

export function setPose(camera, values, start = 0, fov = 64) {
  camera.position.fromArray(values, start);
  camera.rotation.set(values[start + 3], values[start + 4], values[start + 5], 'YXZ');
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.updateMatrixWorld();
}

export class Walker {
  feet = new Vector2();
  velocity = new Vector2();
  move = new Vector2();
  ahead = new Vector2();
  keys = new Set();
  stick = new Vector2();

  constructor(forest) {
    this.forest = forest;
    this.camera = new PerspectiveCamera(64, 16 / 9, 0.05, 480);
    this.trail = new Trail(forest.world);
    this.reset();
  }

  reset() {
    this.feet.set(0, 9);
    this.velocity.set(0, 0);
    this.camera.fov = 64;
    this.camera.updateProjectionMatrix();
    this.heading = this.lift = this.stride = this.gazeHold = this.distance = 0;
    this.pitch = pitch;
    this.framing = this.raised = this.guided = false;
    this.previousAge = -1;
    this.position(0);
  }

  follow() {
    this.guided = !this.guided;
    if (!this.guided) return;
    this.distance = this.trail.closest(this.feet);
    this.trail.sample(this.distance, this.feet);
    this.velocity.set(0, 0);
    this.gazeHold = 0;
  }

  view() {
    this.raised = !this.raised;
    this.framing = true;
    this.gazeHold = 0;
  }

  look(dx, dy) {
    this.framing = false;
    this.heading -= dx * 0.0032;
    this.pitch = clamp(this.pitch - dy * 0.0032, -1.45, 1.49);
    this.gazeHold = 2.4;
  }

  // Within the walkable 43 m circle the exported terrain grid has uniform
  // 0.625 m spacing. Interpolate here instead of shipping FastNoiseLite.
  height(x, z) {
    const { heights, axis } = this.forest.world;
    const n = axis.length;
    const i = x / 0.625 + (n - 1) / 2, j = z / 0.625 + (n - 1) / 2;
    const col = Math.floor(i), row = Math.floor(j);
    const a = row * n + col;
    const at = k => cubic(heights[k - 1], heights[k], heights[k + 1], heights[k + 2], i - col);
    return cubic(at(a - n), at(a), at(a + n), at(a + 2 * n), j - row);
  }

  separate(x, z, gap) {
    const dx = this.feet.x - x, dz = this.feet.y - z;
    const d2 = dx * dx + dz * dz;
    if (d2 >= gap * gap) return;
    if (d2 < 1e-10) this.feet.set(x + gap, z);
    else this.feet.set(x + dx * gap / Math.sqrt(d2), z + dz * gap / Math.sqrt(d2));
  }

  avoid(age) {
    if (age > 0) {
      for (const tree of this.forest.placements) {
        if ((tree.x - this.feet.x) ** 2 + (tree.z - this.feet.y) ** 2 > 1) continue;
        const local = treeAge(tree.record, age);
        if (local) this.separate(tree.x, tree.z, 0.26 * Math.min(1, local) + measure(tree.record, local, 'radius') * tree.scale * 1.2);
      }
    }
    const { rocks } = this.forest.world;
    for (let i = 0; i < rocks.length; i += 3) this.separate(rocks[i], rocks[i + 1], rocks[i + 2] + 0.15);
  }

  advance(dt, age) {
    const { keys, trail, feet, move, velocity } = this;
    const turn = keys.has('ArrowRight') - keys.has('ArrowLeft');
    if (turn) this.look(turn * 495 * dt, 0);
    move.set(keys.has('KeyD') - keys.has('KeyA'),
      (keys.has('KeyS') || keys.has('ArrowDown')) - (keys.has('KeyW') || keys.has('ArrowUp')));
    move.add(this.stick).clampLength(0, 1);
    if (move.lengthSq()) this.guided = false;
    const pace = speed * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2.1 : 1);
    const previousX = feet.x, previousZ = feet.y;
    const ease = 1 - Math.exp(-dt * 3.2);
    if (this.guided) {
      this.distance = (this.distance + dt * pace) % trail.length;
      trail.sample(this.distance, feet);
      this.gazeHold -= dt;
      if (this.gazeHold <= 0) {
        trail.sample(this.distance + 4.2, this.ahead);
        const delta = Math.atan2(feet.x - this.ahead.x, feet.y - this.ahead.y) - this.heading;
        this.heading += Math.atan2(Math.sin(delta), Math.cos(delta)) * ease;
      }
    } else {
      const s = Math.sin(this.heading), c = Math.cos(this.heading);
      move.set(c * move.x + s * move.y, -s * move.x + c * move.y).multiplyScalar(pace);
      move.sub(velocity).clampLength(0, dt * 14);
      velocity.add(move);
      if (velocity.lengthSq() > 1e-10) {
        const next = this.ahead.copy(feet).addScaledVector(velocity, dt).clampLength(0, 43);
        if (this.height(next.x, next.y) > 0.10) feet.copy(next);
        else if (this.height(next.x, feet.y) > 0.10) feet.x = next.x;
        else if (this.height(feet.x, next.y) > 0.10) feet.y = next.y;
      }
      if (feet.x !== previousX || feet.y !== previousZ || this.previousAge !== age) this.avoid(age);
    }
    this.previousAge = age;
    const step = Math.hypot(feet.x - previousX, feet.y - previousZ);
    this.stride += step * 4.2;
    this.lift = clamp(this.lift + (this.raised ? 1 : -1) * dt * 0.75, 0, 1);
    if (this.framing || (this.guided && this.gazeHold <= 0)) {
      const target = this.raised ? -0.62 : pitch;
      this.pitch = lerp(this.pitch, target, ease);
      this.framing = Math.abs(this.pitch - target) > 0.001;
    }
    this.position(Math.min(1, step / Math.max(dt * speed, 0.001)));
    return this.raised ? 0 : step;
  }

  position(moving) {
    const sway = Math.sin(this.stride) * moving * (1 - this.lift);
    const { x, y: z } = this.feet;
    this.camera.position.set(x, this.height(x, z) + eye + smooth(this.lift) * 21 + sway * 0.021, z);
    this.camera.rotation.set(this.pitch, this.heading, sway * 0.0025, 'YXZ');
    this.camera.updateMatrixWorld();
  }

  marker(tree, age) {
    const h = measure(tree.record, treeAge(tree.record, age), 'height') * tree.scale;
    const y = lerp(Math.min(1.46, 0.53 * h), 0.85 * h, smooth(this.lift));
    return new Vector3(tree.x, tree.y + y, tree.z).project(this.camera);
  }

  // Screen coordinates are normalised to [-1, 1]. Match walker.gd's stem
  // capsule on the ground and the upper crown's wider hit area from above.
  pick(x, y, flush) {
    if (!flush) return null;
    const origin = this.camera.position;
    const ray = new Ray(origin, new Vector3(x, y, 0.5).unproject(this.camera).sub(origin).normalize());
    const stem = new Vector3(), top = new Vector3(), hit = new Vector3(), axis = new Vector3();
    let nearest = 68, choice = null;
    for (const tree of this.forest.placements) {
      const { record, scale } = tree;
      const age = treeAge(record, flush);
      if (!age) continue;
      const h = Math.max(0.48, measure(record, age, 'height') * scale);
      stem.set(tree.x, tree.y + (this.raised ? h * 0.59 : 0), tree.z);
      top.set(tree.x, tree.y + h, tree.z);
      const distance2 = ray.distanceSqToSegment(stem, top, hit, axis);
      const range = origin.distanceTo(hit);
      if (range >= nearest || range <= 0) continue;
      let radius = Math.max(0.23, measure(record, age, 'radius') * scale + 0.016 * range) + 0.03 * (axis.y - tree.y);
      if (this.raised) radius = Math.max(radius, measure(record, age, 'spread') * scale * 0.72);
      if (distance2 <= radius * radius) {
        choice = tree;
        nearest = range;
      }
    }
    return choice;
  }
}
