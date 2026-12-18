// PUF4 decoding helpers.
// src/shared/forest-poses.js
import { DataUtils } from "three/src/extras/DataUtils.js";
var ROOT = 0;
var BASE = 2;
var SPRAY = 3;
var SHOOT = 4;
var ticks = 4;
var headerBytes = 10;
var poseTimeBytes = (frames) => (frames - 1) * ticks > 255 ? 2 : 1;
var poseCodec = (frames) => poseTimeBytes(frames) === 1 ? "relative-v1" : "relative-v2";
function hasOffset(kind) {
  return kind !== BASE && kind !== SHOOT;
}
function check(ok) {
  if (!ok) throw Error("Invalid forest data \xB7 pose keys");
}
function resolveRow(view, at, frames, row, values, support, visit) {
  const scale = view.getFloat32(2, true), size = view.getFloat32(6, true);
  const kind = view.getUint8(at++);
  check(kind <= SHOOT && (kind === SHOOT || kind === SPRAY) === (support !== values));
  const stride = frames * 4;
  let a = row - 1, b = a, t = 0;
  if (kind >= BASE) {
    a = view.getUint16(at, true);
    b = a + 1;
    at += 2;
    t = kind === SPRAY ? 1 : view.getUint16(at, true) / 65535;
    if (kind !== SPRAY) at += 2;
  }
  if (kind === ROOT) a = b = -1;
  else check(a >= 0 && b < (support !== values ? support.length / stride : row));
  const count = view.getUint8(at++);
  const timeBytes = poseTimeBytes(frames);
  const time = (i) => timeBytes === 1 ? view.getUint8(i) : view.getUint16(i, true);
  const offsets = hasOffset(kind);
  const step = timeBytes + (offsets ? 8 : 2);
  const end = at + count * step;
  check(count >= 2 && end <= view.byteLength && time(at) === 0 && time(end - step) === (frames - 1) * ticks);
  if (visit) visit({ row, kind, a, b, t, at, count, step });
  let first = 0, x = 0, y = 0, z = 0, w = 0;
  let f = 0;
  for (let key = 0; key < count; key++, at += step) {
    const last = time(at);
    const offset = at + timeBytes;
    const nextX = offsets ? view.getInt16(offset, true) * scale : 0;
    const nextY = offsets ? view.getInt16(offset + 2, true) * scale : 0;
    const nextZ = offsets ? view.getInt16(offset + 4, true) * scale : 0;
    const r = view.getUint16(at + step - 2, true) * size;
    if (key) {
      check(last > first);
      for (; f * ticks <= last; f++) {
        const k = (f * ticks - first) / (last - first);
        const dst = row * stride + f * 4;
        const i = a * stride + f * 4, j = b * stride + f * 4;
        const px = a < 0 ? 0 : support[i] + (support[j] - support[i]) * t;
        const py = a < 0 ? 0 : support[i + 1] + (support[j + 1] - support[i + 1]) * t;
        const pz = a < 0 ? 0 : support[i + 2] + (support[j + 2] - support[i + 2]) * t;
        values[dst] = px + (x + (nextX - x) * k);
        values[dst + 1] = py + (y + (nextY - y) * k);
        values[dst + 2] = pz + (z + (nextZ - z) * k);
        values[dst + 3] = w + (r - w) * k;
      }
    }
    first = last;
    x = nextX;
    y = nextY;
    z = nextZ;
    w = r;
  }
  return end;
}
function decodePoses(bytes, frames, wood, visit) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const rows = view.getUint16(0, true);
  check(rows > 0 && rows <= 8192);
  const values = new Float32Array(rows * frames * 4);
  let at = headerBytes;
  for (let row = 0; row < rows; row++) {
    at = resolveRow(view, at, frames, row, values, wood ?? values, visit);
  }
  check(at === bytes.length);
  return values;
}
function halfPoses(values, frames, instances) {
  const result = new Uint16Array(values.length);
  const half = DataUtils.toHalfFloat;
  if (!instances) {
    for (let i = 0; i < values.length; i++) result[i] = half(values[i]);
    return result;
  }
  check(instances.length * frames === values.length * 4);
  for (let at = 0; at < instances.length; at += 16) {
    const row = instances[at + 12] + 2048 * instances[at + 13];
    const start = row * frames * 4;
    for (let i = start; i < start + frames * 4; i += 4) {
      const x = values[i], y = values[i + 1], z = values[i + 2];
      for (let j = 0; j < 3; j++) {
        result[i + j] = half(x * instances[at + j] + y * instances[at + 4 + j] + z * instances[at + 8 + j]);
      }
      result[i + 3] = half(values[i + 3]);
    }
  }
  return result;
}
export {
  decodePoses,
  halfPoses,
  poseCodec
};
