// PUF4 decoding helpers.
// src/shared/forest-rings.js
var ringBytes = 8;
var START = 1;
var THICK = 2;
var MID = 4;
var FAR = 8;
function expandRotation(word) {
  const largest = word >>> 30, q = [];
  let sum = 0;
  for (let i = 3; i >= 0; i--) {
    if (i === largest) continue;
    const value = ((word & 1023) - 511) / (511 * Math.SQRT2);
    q[i] = value;
    sum += value * value;
    word >>>= 10;
  }
  q[largest] = Math.sqrt(1 - sum);
  return q;
}
export {
  FAR,
  MID,
  START,
  THICK,
  expandRotation,
  ringBytes
};
