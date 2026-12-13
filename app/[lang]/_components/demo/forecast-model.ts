export function noise(...n: number[]) {
  let h = 2166136261;
  for (const v of n) {
    h = Math.imul(h ^ (v + 40503), 16777619);
    h ^= h >>> 13;
  }
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h ^= h >>> 16;
  return ((h >>> 0) % 2001) / 1000 - 1;
}

export type Day = { y: number | null; event?: boolean; stockout?: boolean };

export type Settings = {
  alpha: number;
  beta: number;
  gamma: number;
  phi: number;
  events: boolean;
  stockouts: boolean;
  launchAlpha?: number;
  prior?: { level: number; season: number[] };
};

export type Fit = {
  fitted: (number | null)[];
  ahead: (k: number, event?: boolean) => number;
  spread: (from: number) => { lo: number; hi: number };
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function quantile(xs: number[], q: number) {
  if (!xs.length) return 1;
  const s = [...xs].sort((a, b) => a - b);
  const at = (s.length - 1) * q;
  const lo = Math.floor(at);
  const hi = Math.ceil(at);
  return s[lo] + (s[hi] - s[lo]) * (at - lo);
}

function correlation(a: number[], b: number[]) {
  const ma = mean(a);
  const mb = mean(b);
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < a.length; i++) {
    ab += (a[i] - ma) * (b[i] - mb);
    aa += (a[i] - ma) ** 2;
    bb += (b[i] - mb) ** 2;
  }
  return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
}

function start(days: Day[], from: number, weekday: (i: number) => number, s: Settings) {
  const usable = (d: Day) => d.y !== null && !(s.events && d.event) && !(s.stockouts && d.stockout);
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = from; i < Math.min(days.length, from + 14); i++) {
    if (!usable(days[i])) continue;
    xs.push(i - from);
    ys.push(days[i].y!);
  }
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  xs.forEach((x, k) => {
    sxy += (x - mx) * (ys[k] - my);
    sxx += (x - mx) ** 2;
  });
  const slope = sxx ? sxy / sxx : 0;
  const line = (x: number) => Math.max(0.5, my + slope * (x - mx));
  const weeks = [Array<number | null>(7).fill(null), Array<number | null>(7).fill(null)];
  xs.forEach((x, k) => {
    weeks[x < 7 ? 0 : 1][weekday(from + x)] = ys[k] / line(x);
  });
  const pairs = weeks[0].flatMap((v, j) => (v !== null && weeks[1][j] !== null ? [[v, weeks[1][j]!]] : []));
  const repeat =
    pairs.length >= 5 &&
    correlation(
      pairs.map((p) => p[0]),
      pairs.map((p) => p[1]),
    ) >= 0.6;
  const season = weeks[0].map((v, j) => {
    if (!repeat) return 1;
    const both = [v, weeks[1][j]].filter((x): x is number => x !== null);
    return both.length ? mean(both) : 1;
  });
  const norm = mean(season);
  return { level: line(0), trend: slope, season: season.map((v) => v / norm) };
}

export function smooth(days: Day[], from: number, weekday: (i: number) => number, s: Settings): Fit {
  const n = days.length;
  const fitted: (number | null)[] = Array(n).fill(null);
  let first = from;
  while (first < n && days[first].y === null) first++;
  const init = s.prior
    ? { level: s.prior.level, trend: 0, season: [...s.prior.season] }
    : start(days, first, weekday, s);
  let { level, trend } = init;
  const season = init.season;
  const lifts: number[] = [];
  const uplift = () => (lifts.length ? 1 + (mean(lifts) - 1) * (lifts.length / (lifts.length + 2)) : 1);
  const ratio: (number | null)[] = Array(n).fill(null);
  for (let i = first; i < n; i++) {
    const d = days[i];
    const j = weekday(i);
    const base = Math.max(0, (level + s.phi * trend) * season[j]);
    const known = s.events && d.event;
    const up = known ? uplift() : 1;
    const f = base * up;
    fitted[i] = f;
    if (d.y === null) continue;
    if (!(s.stockouts && d.stockout) && f > 0) ratio[i] = d.y / f;
    if (s.stockouts && d.stockout) continue;
    let y = d.y;
    if (known) {
      const had = lifts.length;
      if (base > 0) lifts.push(d.y / base);
      if (!had) continue;
      y = d.y / up;
    }
    const a = s.prior && s.launchAlpha && i - first < 14 ? s.launchAlpha : s.alpha;
    const was = level;
    level = Math.max(0.5, a * (y / season[j]) + (1 - a) * (level + s.phi * trend));
    trend = s.beta * (level - was) + (1 - s.beta) * s.phi * trend;
    season[j] = s.gamma * (y / level) + (1 - s.gamma) * season[j];
  }
  const ahead = (k: number, event = false) => {
    let damp = 0;
    for (let i = 1; i <= k; i++) damp += s.phi ** i;
    const base = Math.max(0, (level + damp * trend) * season[weekday(n - 1 + k)]);
    return s.events && event ? base * uplift() : base;
  };
  const spread = (since: number) => {
    const rs = ratio.slice(Math.max(first, since)).filter((r): r is number => r !== null);
    return {
      lo: Math.min(0.6, Math.max(0.04, 1 - quantile(rs, 0.1))),
      hi: Math.min(0.8, Math.max(0.04, quantile(rs, 0.9) - 1)),
    };
  };
  return { fitted, ahead, spread };
}

export const widen = (k: number) => Math.sqrt(1 + 0.35 * k);
