// More trees establish early, with smaller groups filling gaps later.
// Hash centimetre positions so a tree keeps its planting date across loads,
// camera moves and changes to placement order.
export function plantingAt(x, z) {
  const hash = Math.imul(Math.round(100 * x), 0x85ebca77) ^ Math.imul(Math.round(100 * z), 0x9e3779b1);
  const p = (hash >>> 0) / 2 ** 32;
  if (p < 0.30) return 0;
  if (p < 0.50) return 6;
  if (p < 0.65) return 15;
  if (p < 0.80) return 26;
  if (p < 0.90) return 37;
  return 45;
}

export function treeAge(record, flush) {
  return record.season?.flush ?? Math.max(0, flush - (record.planted ?? 0));
}

// Keep the scale fixed while scrubbing. A late planting only reaches the
// first part of its recording by the end of the forest timeline.
export function portraitSpan({ record, scale }) {
  const { metrics } = record.info;
  const last = metrics.length - 1 - (record.planted ?? 0);
  return (metrics[last].height + 2) * scale * 1.11;
}

// Keep the baked root and rock shade in R and G. Stamp the planting date
// of the strongest root into B, weighted by R for filtering at the edges.
// The terrain covers 128 m at four texels per metre. The original root
// footprint has radius 1.8 m at unit scale and a quadratic falloff.
export function datedContacts(contacts, placements) {
  const map = new Uint8Array(512 * 512 * 4);
  for (let i = 0; i < contacts.length; i += 2) {
    map[2 * i] = contacts[i];
    map[2 * i + 1] = contacts[i + 1];
  }
  for (const { x, z, scale, record } of placements) {
    const u = x * 4 + 255.5, v = z * 4 + 255.5, r = 1.8 * 4 * scale;
    for (let j = Math.max(0, Math.floor(v - r)); j < Math.min(512, v + r); j++) {
      for (let i = Math.max(0, Math.floor(u - r)); i < Math.min(512, u + r); i++) {
        const t = ((i - u) ** 2 + (j - v) ** 2) / (r * r);
        const k = 4 * (j * 512 + i);
        if (t >= 1 || Math.round(255 * (1 - t) ** 2) < map[k]) continue;
        map[k + 2] = Math.round(map[k] * record.planted / 60);
      }
    }
  }
  return map;
}
