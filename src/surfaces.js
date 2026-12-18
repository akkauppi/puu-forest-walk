import { Vector3 } from './three.js';
import { sidesFor, template } from './segments.js';

// The two paths share index order, UV seams and pose rows. For the shader
// path each vertex holds a unit template sample. For mesh it holds the
// complete specimen-space offset, before the animated radius is applied.
const shapes = new Map([0, 3, 5, 6, 8, 16].map(n => [n, template(n)]));

function surface(poses, frames) {
  const position = [], uv = [], uv2 = [];
  const lists = Array.from({ length: frames }, () => []);
  function vertex(x, y, z, u, v, row, shade) {
    position.push(x, y, z);
    uv.push(u, v);
    uv2.push(row, shade);
  }
  // Draw exactly the union of the two integer endpoints. This includes
  // a collapsed tip cap and handles arbitrary shed/renew cycles in reverse.
  function add(a, b, indices, first) {
    let previous = false;
    for (let f = first; f < frames; f++) {
      const live = poses[(a * frames + f) * 4 + 3] || poses[(b * frames + f) * 4 + 3];
      if (live || previous) lists[f].push(...indices);
      previous = live;
    }
  }
  function finish(shortCounts) {
    if (position.length / 3 >= 65535) throw Error('Forest surface exceeds 16-bit vertex limit');
    // Pack the final GPU index buffer here, off the render thread.
    const index = new Uint16Array(lists.reduce((n, list) => n + list.length, 0));
    let offset = 0;
    const ranges = lists.map(list => {
      const start = offset;
      index.set(list, start);
      offset += list.length;
      return [start, list.length];
    });
    // A second set of ranges stops before the supplementary twig indices.
    if (shortCounts) ranges.push(...ranges.map(([start], i) => [start, shortCounts[i]]));
    return { position: Float32Array.from(position), uv: Float32Array.from(uv),
      uv2: Float32Array.from(uv2), index, ranges };
  }
  return { position, vertex, add, finish, counts: () => lists.map(list => list.length) };
}

export function woodSurface(groups, rings, poses, frames, level, mesh, twigs = false) {
  const out = surface(poses, frames);
  const starts = new Map(), forks = [];
  const radial = new Vector3();
  function ring(row, sides) {
    if (starts.has(row)) return starts.get(row);
    const start = out.position.length / 3;
    starts.set(row, start);
    const i = row * 8, stem = rings[i + 5];
    const q = { x: rings[i], y: rings[i + 1], z: rings[i + 2], w: rings[i + 3] };
    const { position } = shapes.get(sides);
    for (let k = 0; k <= sides; k++) {
      const t = 6 * k;
      if (mesh) {
        radial.set(position[t], 0, position[t + 1]).applyQuaternion(q);
        radial.multiplyScalar(stem ? 1 + rings[i + 6] * (0.50 + 0.25 * position[t + 2]) : 1.07);
        radial.y -= rings[i + 7];
      } else radial.fromArray(position, t);
      out.vertex(radial.x, radial.y, radial.z, k / sides, rings[i + 4], row, stem ? 1 : 0.5);
    }
    return start;
  }
  for (const [side, { data, counts }] of groups.entries()) {
    const sides = sidesFor(level, side);
    let birth = 0;
    for (let i = 0; i < data.length; i += 4) {
      while (counts[birth] <= i / 4) birth++;
      const a = data[i], b = data[i + 1];
      const first = ring(a, sides), last = ring(b, sides);
      const indices = [];
      for (let k = 0; k < sides; k++) {
        const x = first + k, y = last + k;
        indices.push(x, y, y + 1, x, y + 1, x + 1);
      }
      out.add(a, b, indices, birth);
      if (twigs && side) {
        const faces = [];
        // Six stations on a forked twig. UV2.y marks these vertices for
        // bark.gdshaderinc. The shader owns the shape in both players.
        const start = out.position.length / 3;
        for (let j = 0; j < 6; j++) {
          for (const sign of [-1, 1]) out.vertex(j, sign, 0, 0, 0, b, -1);
          if (!j) continue;
          const x = start + 2 * [0, 0, 1, 2, 1, 2][j], y = start + 2 * j;
          faces.push(x, y, y + 1, x, y + 1, x + 1);
        }
        forks.push([b, faces, birth]);
      }
    }
  }
  const counts = twigs && out.counts();
  for (const [b, faces, birth] of forks) out.add(b, b, faces, birth);
  return out.finish(counts);
}

export function spraySurface({ data, counts }, poses, frames, mesh) {
  const out = surface(poses, frames);
  const { uv, indices } = shapes.get(0);
  let birth = 0;
  for (let i = 0; i < data.length; i += 8) {
    while (counts[birth] <= i / 8) birth++;
    const row = data[i + 3], start = out.position.length / 3;
    for (let k = 0; k < 8; k += 2) {
      const u = uv[k], v = uv[k + 1];
      const offset = j => data[i + j] * (v - 0.19) + data[i + j + 4] * (u - 0.5);
      if (mesh) out.vertex(offset(0), offset(1), offset(2), u, v, row, data[i + 7]);
      else out.vertex(0, 0, 0, u, v, i / 8, 0);
    }
    out.add(row, row, indices[0].map(index => start + index), birth);
  }
  return out.finish();
}
