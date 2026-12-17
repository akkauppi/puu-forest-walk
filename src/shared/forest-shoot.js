// PUF4 decoding helpers.
// src/shared/forest-shoot.js
import { Vector3 } from "three/src/math/Vector3.js";
var shootBytes = 13;
var signedScale = 8388607;
var up = new Vector3(0, 1, 0);
var sign = (n) => n < 0 ? -1 : 1;
function shootIndexType(count) {
  return count <= 65536 ? Uint16Array : Uint32Array;
}
function readI24(view, at) {
  return view.getUint16(at, true) + 65536 * view.getInt8(at + 2);
}
function decodeForward(u, v) {
  let x = u / signedScale, y = v / signedScale;
  const z = 1 - Math.abs(x) - Math.abs(y);
  if (z < 0) [x, y] = [(1 - Math.abs(y)) * sign(x), (1 - Math.abs(x)) * sign(y)];
  return new Vector3(x, y, z).normalize();
}
function readShootBasis(view, at) {
  const forward = decodeForward(readI24(view, at), readI24(view, at + 3));
  const twist = readI24(view, at + 6) / signedScale;
  const side = new Vector3().crossVectors(up, forward).normalize().applyAxisAngle(forward, twist);
  return [side, new Vector3().crossVectors(forward, side), forward];
}
export {
  readShootBasis,
  shootBytes,
  shootIndexType
};
