import { noise, smooth, widen, type Day, type Settings } from "./forecast-model";

export const storeIds = ["A", "B", "C", "D", "E", "F"];
export const productIds = ["A", "B", "C", "D", "E", "F", "G", "H"];
export const HISTORY = 28;
export const AHEAD = 7;
export const NEW = 7;
export const TODAY = 60;
export const LAUNCH = TODAY - 13;

const productBase = [55, 24, 83, 12, 35, 47, 16, 30];
const productTrend = [0.06, 0, -0.03, 0, 0.04, 0.08, 0, 0];
const storeScale = [1, 0.82, 1.22, 0.64, 1.08, 0.9];
const week = [1.24, 0.9, 0.86, 0.94, 1, 1.12, 1.34];
const weekday = (d: number) => (d + 6) % 7;

export function dateOf(d: number) {
  const t = Date.UTC(2026, 10, 18 + d - TODAY);
  return new Date(t).toISOString().slice(0, 10);
}

const holidays = new Set(["2026-10-12", "2026-11-03", "2026-11-23"]);
export const isHolidayDate = (iso: string) => holidays.has(iso);
const isHoliday = (d: number) => holidays.has(dateOf(d));
const holidayLift = (c: number) => 1.16 + 0.02 * ((c * 3) % 4);
const weekMean = week.reduce((a, b) => a + b, 0) / 7;
const yearly = (d: number) => 1.04 + 0.0025 * Number(dateOf(d).slice(8, 10));

const eventDay = [6, null, 0, null, 9, null];
const isEvent = (r: number, _c: number, d: number) => d >= 14 && eventDay[r] !== null && d % 14 === eventDay[r];
const liftOf = (r: number, c: number) => (r === 2 && c === 1 ? 1.8 : 1.32 + 0.14 * noise(r, c, 5));
const isStockout = (r: number, c: number, d: number) =>
  d >= 14 &&
  ((r === 4 && c === 3 && (d % 23 === 2 || d % 23 === 3)) ||
    (productBase[c] <= 24 && c !== NEW && !(r === 4 && c === 3) && noise(r, c, d, 7) > 0.95));

function demand(r: number, c: number, d: number): Day {
  const b = productBase[c] * storeScale[r];
  const w = week[weekday(d)];
  let norm = b * w * (1 + (productTrend[c] * (d - TODAY)) / 28);
  if (c === NEW) {
    if (d < LAUNCH) return { y: null };
    norm = b * w * Math.max(1, 1.55 - 0.035 * (d - LAUNCH));
  }
  if (isHoliday(d)) norm *= holidayLift(c);
  const event = isEvent(r, c, d);
  const stockout = isStockout(r, c, d);
  const y = stockout
    ? norm * (0.16 + 0.05 * noise(r, c, d, 3))
    : norm * (event ? liftOf(r, c) : 1) * (1 + 0.075 * noise(r, c, d));
  return { y: Math.max(0, Math.round(y)), event, stockout };
}

const before: Settings = { alpha: 0.3, beta: 0.05, gamma: 0.1, phi: 0.9, events: false, stockouts: false };
const after: Settings = { ...before, events: true, stockouts: true, launchAlpha: 0.5 };

export type CauseId = 0 | 1 | 2;

export type Series = {
  actual: (number | null)[];
  before: (number | null)[];
  after: (number | null)[];
  p10: number[];
  p50: number[];
  p90: number[];
  cause: CauseId | null;
  marks: [number[], number[], number[]];
  impact: [number[], number[], number[]];
  weights: number[];
  volume: number;
};

export type State = {
  day: number;
  cells: Series[][];
  shares: number[];
  worst: [number, number][];
  fresh: boolean;
};

function categoryOf(days: Day[], c: number, d: number) {
  for (let k = 0; k <= 3; k++) if (days[d - k]?.stockout) return 2;
  if (days[d].event) return 1;
  if (c === NEW && d >= LAUNCH && d - LAUNCH < 14) return 0;
  return 3;
}

function prior(r: number, from: number, upto: number) {
  const level: number[] = [];
  const sums = Array(7).fill(0);
  const counts = Array(7).fill(0);
  for (let c = 0; c < productIds.length; c++) {
    if (c === NEW) continue;
    const days: Day[] = [];
    for (let d = from; d < upto; d++) days.push(demand(r, c, d));
    const clean = days.flatMap((x, k) => (x.y !== null && !x.event && !x.stockout ? [[from + k, x.y]] : []));
    const m = clean.reduce((a, [, y]) => a + y, 0) / clean.length;
    level.push(m);
    for (const [d, y] of clean) {
      sums[weekday(d)] += y / m;
      counts[weekday(d)] += 1;
    }
  }
  const season = sums.map((s, j) => (counts[j] ? s / counts[j] : 1));
  const norm = season.reduce((a, b) => a + b, 0) / 7;
  return { level: (0.7 * level.reduce((a, b) => a + b, 0)) / level.length, season: season.map((v) => v / norm) };
}

function cellAt(r: number, c: number, day: number): Series {
  const from = Math.max(0, day - 83);
  const days: Day[] = [];
  for (let d = 0; d <= day; d++) days.push(d < from ? { y: null } : demand(r, c, d));
  const young = c === NEW && LAUNCH >= from;
  const extra = young ? { prior: prior(r, LAUNCH - 28, LAUNCH) } : {};
  const base = smooth(days, from, weekday, { ...before, ...extra });
  const best = smooth(days, from, weekday, { ...after, ...extra });
  const lo = day - HISTORY + 1;
  const window = days.slice(lo);
  const round = (v: number | null) => (v === null ? null : Math.round(v));
  const actual = window.map((x) => x.y);
  const errs = [0, 0, 0, 0];
  const marks: [number[], number[], number[]] = [[], [], []];
  const impact: [number[], number[], number[]] = [[], [], []];
  for (let d = lo; d <= day; d++) {
    const i = d - lo;
    const y = days[d].y;
    const f = base.fitted[d];
    if (y !== null && f !== null) errs[categoryOf(days, c, d)] += Math.abs(y - f);
    if (c === NEW && d >= LAUNCH && d - LAUNCH < 7) {
      marks[0].push(i);
      impact[0].push(i);
    }
    if (days[d].event) {
      marks[1].push(i);
      impact[1].push(i);
    }
    if (days[d].stockout) marks[2].push(i);
    else if ([1, 2, 3].some((k) => days[d - k]?.stockout)) impact[2].push(i);
  }
  const total = errs.reduce((a, b) => a + b, 0);
  const top = [0, 1, 2].reduce((a, b) => (errs[b] > errs[a] ? b : a), 0) as CauseId;
  const cause = total > 0 && errs[top] / total >= 0.35 ? top : null;
  const { lo: down, hi: up } = best.spread(lo);
  const p50: number[] = [];
  const p10: number[] = [];
  const p90: number[] = [];
  for (let k = 0; k < AHEAD; k++) {
    const m = best.ahead(k + 1, isEvent(r, c, day + k + 1)) * (isHoliday(day + k + 1) ? holidayLift(c) : 1);
    p50.push(Math.round(m));
    p10.push(Math.round(m * (1 - down * widen(k))));
    p90.push(Math.round(m * (1 + up * widen(k))));
  }
  return {
    actual,
    before: base.fitted.slice(lo).map(round),
    after: best.fitted.slice(lo).map(round),
    p10,
    p50,
    p90,
    cause,
    marks,
    impact,
    weights: errs,
    volume: actual.reduce<number>((a, b) => a + (b ?? 0), 0),
  };
}

const cache = new Map<number, State>();

export function stateAt(day: number): State {
  const hit = cache.get(day);
  if (hit) return hit;
  const cells = storeIds.map((_, r) => productIds.map((_, c) => cellAt(r, c, day)));
  const sums = [0, 0, 0, 0];
  const worst: [number, number][] = [
    [0, 0],
    [0, 0],
    [0, 0],
  ];
  const best = [-1, -1, -1];
  cells.forEach((row, r) =>
    row.forEach((s, c) =>
      s.weights.forEach((w, k) => {
        sums[k] += w;
        const rate = w / Math.max(1, s.volume);
        if (k < 3 && rate > best[k]) {
          best[k] = rate;
          worst[k] = [r, c];
        }
      }),
    ),
  );
  const total = sums.reduce((a, b) => a + b, 0);
  const state = { day, cells, shares: sums.map((v) => v / total), worst, fresh: day - LAUNCH < HISTORY };
  cache.set(day, state);
  return state;
}

function factorsAt(r: number, c: number, d: number) {
  return [
    week[weekday(d)] / weekMean,
    yearly(d),
    isHoliday(d) ? holidayLift(c) : 1,
    isEvent(r, c, d) ? liftOf(r, c) : 1,
  ];
}

function split(r: number, c: number, d: number, total: number) {
  const factors = factorsAt(r, c, d);
  let v = total / factors.reduce((a, b) => a * b, 1);
  const base = v;
  const parts = factors.map((f) => {
    const add = v * (f - 1);
    v += add;
    return add;
  });
  return { base, parts, total };
}

function expected(r: number, c: number, d: number) {
  const b = productBase[c] * storeScale[r];
  const w = week[weekday(d)];
  let norm = b * w * (1 + (productTrend[c] * (d - TODAY)) / 28);
  if (c === NEW) {
    if (d < LAUNCH) return null;
    norm = b * w * Math.max(1, 1.55 - 0.035 * (d - LAUNCH));
  }
  if (isHoliday(d)) norm *= holidayLift(c);
  return norm * (isEvent(r, c, d) ? liftOf(r, c) : 1);
}

export type Split = { base: number; parts: number[]; total: number };

export function partsSeries(r: number, c: number, day: number, p50: number[]): (Split | null)[] {
  const out: (Split | null)[] = [];
  for (let i = 0; i < HISTORY + AHEAD; i++) {
    const d = day - HISTORY + 1 + i;
    const total = i < HISTORY ? expected(r, c, d) : p50[i - HISTORY];
    out.push(total === null ? null : split(r, c, d, total));
  }
  return out;
}

export function breakdown(r: number, c: number, day: number, k: number, total: number) {
  const { parts } = split(r, c, day + k + 1, total);
  const steps = parts.map(Math.round);
  return { base: total - steps.reduce((a, b) => a + b, 0), steps, total };
}
