import { width, height, north, west, scale } from './grid.js';

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function ramp(x, a, b) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export function groundAt(map, x, z) {
  const a = clamp((x - west) * scale - 0.5, 0, width - 1);
  const b = clamp((z - north) * scale - 0.5, 0, height - 1);
  const col = Math.floor(a), row = Math.floor(b);
  function at(i, j) {
    const k = (Math.min(height - 1, j) * width + Math.min(width - 1, i)) * 4;
    return (map[k + 2] + 256 * map[k + 3]) / 100;
  }
  const along = j => at(col, j) * (1 - a + col) + at(col + 1, j) * (a - col);
  return along(row) * (1 - b + row) + along(row + 1) * (b - row);
}

export function route(t, walk, ground) {
  if (walk) {
    const x = -282 + 138 * t, z = 13 - 6 * t - 7 * Math.exp(-(((t - 0.52) / 0.13) ** 2));
    const y = ground(x, z) + 1.68;
    return [[x, y, z], [x + 32, y + 0.7, z - 1.5]];
  }
  // An elongated closed orbit. At either end look across the park while
  // turning, keeping forward travel on the two long legs.
  const a = t * Math.PI * 2 - 0.95, x = -222 + 106 * Math.sin(a);
  const z = -0.05 * x + 5 * Math.cos(a), y = ground(x, z) + 17 + 1.8 * Math.sin(2 * a);
  const aim = x + 55 * Math.cos(a) - 13 * Math.sin(a);
  return [[x, y, z], [aim, 7.7, -0.05 * aim - 8 * Math.sin(a)]];
}

// Years back is measured at the first midsummer, as on the bench.
// The following spring can advance one flush, up to the register limit.
export function growth(flush, yearsBack, extension) {
  return clamp(flush - yearsBack + clamp(extension, 0, 1), 0, flush);
}

export function surfaceState(climate, day) {
  const { ground, depth, branches, snowfall } = climate.at(day);
  // Tuned grass cues. Greening follows the local warm-up, senescence the
  // autumn cooling date. Interpolate through the first and last summer.
  const autumn = ramp(day, climate.colour - 14, climate.fall + 8);
  const spring = ramp(day, climate.unfold(25, true) - 12, climate.unfold(90, true) + 12);
  const dry = ramp(day, 5, 53) * (1 - ramp(day, 53, 89));
  return { ground, branches, snowfall, depth, dry, brown: autumn * (1 - spring),
    paving: Math.min(ground, depth / 10), leaves: ramp(day, climate.fall - 16, climate.fall - 2) *
      (1 - ramp(day, climate.fall - 2, climate.fall + 8)) };
}

// Aggregate equivalent of seasons.gdshaderinc for distant cards.
export function pigment(s) {
  const [spring, colour, fall] = s.season_days;
  const [, red, evergreen] = s.season_tree;
  const mix = (a, b, t) => a + (b - a) * t;
  const fresh = evergreen ? 0.28 * ramp(spring, 0, 5) * (1 - ramp(spring, 5, 42)) : 1 - ramp(spring, 21, 49);
  return s.summer_leaf.map((v, i) => {
    const summer = mix(v, s.spring_leaf[i], fresh);
    if (evergreen) return summer;
    const early = mix(summer, mix(s.early_leaf[i], s.early_red[i], red), ramp(colour, 0, 5));
    const peak = mix(early, mix(s.peak_leaf[i], s.peak_red[i], red), ramp(colour, 5, 10));
    return mix(peak, mix(s.brown_leaf[i], s.brown_red[i], red), ramp(fall, -10, 0));
  });
}
