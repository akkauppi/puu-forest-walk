// Day zero is 1 July UTC. Keep both springs for growth across New Year.
const clamp = t => Math.max(0, Math.min(1, t));
const mix = (a, b, t) => a + (b - a) * t;
function smooth(t) {
  t = clamp(t);
  return t * t * (3 - 2 * t);
}

export function snowLoad(previous, rise, temperature) {
  const retention = mix(2 ** -0.25, 0.15, clamp((temperature + 5) / 5));
  return clamp(previous * retention + (rise >= 1 ? rise / 5 : 0));
}

export function weather({ year, days }) {
  const start = Date.UTC(year, 6, 1);
  const index = (y, m, d) => (Date.UTC(y, m - 1, d) - start) / 86400000;
  const first = index(year, 1, 1), january = index(year + 1, 1, 1);
  const length = index(year + 1, 7, 1);
  if (days.length !== 2 * (length - first)) throw Error('Incomplete weather year');
  const heat = [], ground = [], branches = [], depths = [], falling = [];
  let depth = 0, load = 0, sum = 0, week = 0, colour, cold;
  for (let i = 0; i < days.length; i += 2) {
    const day = first + i / 2;
    const temp = days[i], snow = days[i + 1] ?? depth;
    if (day === january) sum = 0;
    sum += Math.max(0, temp - 50);
    heat.push(sum / 10);
    week += temp - (days[i - 14] ?? 0);
    if (day < 0) continue;
    if (day < january) {
      if (week < 700) colour ??= day;
      if (week < 350) cold ??= day;
    }
    load = snowLoad(load, snow - depth, temp / 10);
    falling.push(snow - depth >= 1 ? clamp((snow - depth) / 5) : 0);
    depths.push(snow);
    depth = snow;
    ground.push(clamp(depth / 5));
    branches.push(load);
  }
  if (cold === undefined) throw Error('No autumn cooling trigger');
  function unfold(target, next) {
    for (let day = next ? january : first; day < (next ? length : 0); day++) {
      if (heat[day - first] >= target) return day + 1;
    }
    throw Error('Heat target not reached');
  }
  function at(day) {
    const i = Math.floor(day);
    const sample = a => mix(a[i], a[i + 1] ?? a[i], day - i);
    return { ground: sample(ground), branches: sample(branches), depth: sample(depths), snowfall: sample(falling) };
  }
  return { year, start, index, length, january, heat, first, unfold, colour, fall: cold + 10, at };
}

// A portable integer hash for register ids, also exact on GDScript int64.
function random(n) {
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
}

function rgb(hex) {
  return hex.match(/../g).map(s => parseInt(s, 16) / 255);
}

// As foliage closes, fade the supplementary subpixel fork strokes.
// Recorded limbs and the centre lines of the forks never move with this.
export function twigWidth(spring, fall, spread) {
  const width = spread + 1.25;
  return 1 - smooth(spring / 21) * (1 - smooth((fall + width) / (2 * width)));
}

export function calendar(info, climate, { id = info.seed, genus, paatyyppi, flush } = {}) {
  if (!info.phenology || !climate) return null;
  let p = info.phenology;
  if (p.generic && genus && (genus === 'Larix' ||
    (!p.evergreen && genus !== (p.kind === 'lime' ? 'Tilia' : 'Acer')))) p = p.generic;
  const street = paatyyppi === 'Katu';
  const bias = street ? p.streetRedBias ?? 0 : 0;
  const red = (p.redMax ?? 0) * mix(bias, 1, random(id ^ 0x73ac));
  const offset = (2 * random(Number(id) + 1) - 1) * p.treeDays;
  const autumn = offset + (street ? p.streetDays : 0);
  const spread = street ? p.streetSpread : p.shootDays;
  const buds = [false, true].map(next => climate.unfold(p.heat, next) + offset);
  const last = info.metrics.length - 1;
  const age = flush ?? last - 1; // completed flushes at the first midsummer
  const constants = {
    season_tree: [p.shootDays, red, p.evergreen ? 1 : 0, 1],
    spring_leaf: rgb(p.ramp[0]), summer_leaf: rgb(p.ramp[1]),
    early_leaf: rgb(p.ramp[2]), peak_leaf: rgb(p.ramp[3]), brown_leaf: rgb(p.ramp[4]),
    early_red: rgb((p.red ?? p.ramp)[2]), peak_red: rgb((p.red ?? p.ramp)[3]),
    brown_red: rgb((p.red ?? p.ramp)[4])
  };
  return day => {
    const next = Number(day >= climate.january);
    const spring = day - buds[next];
    const autumnDay = day - autumn - next * climate.length;
    return {
      ...constants, flush: Math.max(0, Math.min(last, age - 1 + next + smooth(spring / 42))),
      season_days: [spring, autumnDay - climate.colour, autumnDay - climate.fall, spread],
      twig_width: twigWidth(spring, autumnDay - climate.fall, spread),
      branch_snow: climate.at(day).branches
    };
  };
}
