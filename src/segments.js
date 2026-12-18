import { Vector3 } from './three.js';
import { ringBytes, expandRotation, START, THICK, MID, FAR } from './shared/forest-rings.js';

// Birth order bounds the candidate set for each frame. Surface indices
// omit any candidates that have since shed. Pose addresses stay fixed.
function group(items, frames) {
  items.sort((a, b) => a.birth - b.birth);
  const counts = new Uint16Array(frames);
  for (const { birth } of items) counts[birth]++;
  for (let i = 1; i < frames; i++) counts[i] += counts[i - 1];
  return { counts, data: Float32Array.from(items.flatMap(item => item.values)) };
}

function birth(poses, row, frames) {
  for (let i = 0; i < frames; i++) if (poses[(row * frames + i) * 4 + 3]) return i;
  throw Error('Invalid forest data · empty growth track');
}

export function tubes(bytes, poses, frames) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const rows = bytes.length / ringBytes;
  if (!Number.isInteger(rows) || rows * frames * 4 !== poses.length) throw Error('Invalid forest data · ring count');
  const rings = new Float32Array(rows * 8);
  const levels = [0, MID, FAR].map(levelFlags => {
    const groups = [[], [], []]; // trunk, thick limbs, fine limbs
    let base, previous, side;
    for (let row = 0; row < rows; row++) {
      const at = row * ringBytes;
      const order = bytes[at + 6], flags = bytes[at + 7];
      if (!order || (!row && !(flags & START))) throw Error('Invalid forest data · ring order');
      if (!levelFlags) {
        const along = view.getUint16(at + 4, true) / 2048;
        rings.set(expandRotation(view.getUint32(at, true)), row * 8);
        rings.set([along, order === 1 ? 1 : 0, order === 1 ? Math.exp(-3.2 * along) : 0,
          order === 1 && (flags & START) ? 1.75 : 0], row * 8 + 4);
      }
      if (flags & START) {
        base = previous = row;
        // Both reduced levels use triangles for every limb. Keep them
        // in a single draw even if the close level resolves six sides.
        side = order === 1 ? 0 : !levelFlags && (flags & THICK) ? 1 : 2;
      } else if (!levelFlags || (levelFlags & flags)) {
        // Include the first collapsed cap beyond the current tip.
        groups[side].push({ birth: birth(poses, previous, frames),
          values: [previous, row, base, (base * 0.61803398875) % 1] });
        previous = row;
      }
    }
    return groups.map(items => group(items, frames));
  });
  return { rings, levels };
}

// Expand a seed once, in double precision like the baker. Two vectors per
// card suffice for either player to generate all four corners in the shader.
export function cards(seeds, poses, frames, needle) {
  if (seeds.length * frames * 4 !== poses.length * 3) throw Error('Invalid forest data · spray count');
  const items = [], up = new Vector3(0, 1, 0);
  for (let at = 0; at < seeds.length; at += 3) {
    const row = at / 3, first = birth(poses, row, frames);
    const id = seeds[at] + 256 * seeds[at + 1] + 65536 * (seeds[at + 2] & 127);
    const count = 2 + (seeds[at + 2] >> 7);
    const size = (needle ? 1.27 : 1.18) * Math.sqrt(3 / count);
    for (let i = 0; i < count; i++) {
      const angle = id * 1.37 + i * 2.39996323;
      const dy = (needle ? 0.17 : -0.07) + 0.80 * Math.cos(id + 2.7 * i);
      const ray = new Vector3(Math.cos(angle), dy, Math.sin(angle)).normalize();
      const width = ray.clone().cross(up).normalize().applyAxisAngle(ray, 1.24 * Math.sin(3.1 * angle));
      const shade = 0.82 + 0.18 * Math.sin(4.3 * angle);
      items.push({ birth: first, values: [...ray.multiplyScalar(size).toArray(), row,
        ...width.multiplyScalar(size).toArray(), shade] });
    }
  }
  return group(items, frames);
}

// Without a projection estimate use the default side counts for each level.
export function sidesFor(level, side, pixels = Infinity) {
  if (side === 2) return 3;
  if (side === 1) return !level && pixels >= 3 ? 6 : 3;
  return !level && pixels >= 14 ? 16 : level < 2 && pixels >= 5 ? 8 : 5;
}

export function template(sides) {
  const position = [], uv = [], indices = [];
  if (!sides) {
    return { position: new Float32Array(12), uv: Float32Array.of(0, 0, 1, 0, 1, 1, 0, 1),
      indices: [Uint16Array.of(0, 1, 2, 0, 2, 3)] };
  }
  for (let k = 0; k <= sides; k++) {
    // Duplicate the seam UV, with bit-identical offsets at U=0 and U=1.
    const a = 2 * Math.PI * (k % sides) / sides;
    for (const end of [0, 1]) {
      position.push(Math.cos(a), Math.sin(a), Math.cos(5 * a));
      uv.push(k / sides, end);
    }
    const i = 2 * k;
    if (k) indices.push(i - 2, i - 1, i + 1, i - 2, i + 1, i);
  }
  return { position: Float32Array.from(position), uv: Float32Array.from(uv), indices: [Uint16Array.from(indices)] };
}
