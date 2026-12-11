import type { Language } from "@/lib/languages";

export const year = 2026;
const month = 11;
export const sourceCount = 4;
const parts = "ABCDEFGH";
const kanji = ["一", "二", "三"];
const words = ["One", "Two", "Three"];
const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

type Spec = {
  src: number;
  day: number;
  dept: number;
  part: number;
  qty: number;
  dateV: number;
  deptV: number;
  partV: number;
  qtyV: number;
  copy?: boolean;
};

export type Raw = { src: number; cells: readonly [string, string, string, string] };
export type Item = Raw & { clean: readonly [string, string, string, string]; dup: boolean; fixes: number };
export type Result = {
  include: readonly boolean[];
  rows: number;
  counts: readonly [dates: number, names: number, dups: number];
  sample: readonly Item[];
  depts: readonly number[];
  prev: readonly number[];
  daily: readonly number[];
  weekly: readonly number[];
};

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const weekday = (m: number, d: number) => new Date(Date.UTC(year, m - 1, d)).getUTCDay();
const daysIn = (m: number) => new Date(Date.UTC(year, m, 0)).getUTCDate();
const sourceOf = (dept: number, part: number) => (dept === 1 ? 3 : dept === 0 ? (part < 4 ? 0 : 1) : part < 4 ? 1 : 2);
const base = (dept: number, part: number) => 300 + (((dept * 8 + part) * 389) % 1100);

function generate(m: number, seed: number, factor: readonly number[]) {
  const r = random(seed);
  const out: Spec[] = [];
  for (let day = 1; day <= daysIn(m); day++) {
    const wd = weekday(m, day);
    if (wd === 0 || wd === 6) continue;
    for (let src = 0; src < sourceCount; src++) {
      const block: Spec[] = [];
      for (let dept = 0; dept < 3; dept++) {
        for (let part = 0; part < parts.length; part++) {
          if (sourceOf(dept, part) !== src) continue;
          const lots = r() < 0.55 ? 3 : 2;
          const used = new Set<number>();
          for (let l = 0; l < lots; l++) {
            let qty = Math.round((base(dept, part) * factor[dept] * (0.7 + 0.6 * r())) / 10) * 10;
            while (used.has(qty)) qty += 10;
            used.add(qty);
            block.push({ src, day, dept, part, qty, dateV: r(), deptV: r(), partV: r(), qtyV: r() });
          }
        }
      }
      const rate = src === 0 ? 0.02 : src === 2 ? 0.04 : 0;
      const copies = block
        .filter(() => r() < rate)
        .map((s) => ({ ...s, dateV: src === 2 ? 1 - s.dateV : s.dateV, copy: true }));
      out.push(...block, ...copies);
    }
  }
  return out;
}

const november = generate(month, 20261101, [1.11, 1.02, 1.09]);
const october = generate(month - 1, 20261001, [1, 1, 1]);

const pad = (n: number) => String(n).padStart(2, "0");
const grouped = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const wide = (s: string) =>
  s.replace(/[0-9A-Za-z,]/g, (c) => (c === "," ? "，" : String.fromCharCode(c.charCodeAt(0) + 0xfee0)));
const iso = (m: number, d: number) => `${year}-${pad(m)}-${pad(d)}`;

export const deptName = (dept: number, lang: Language) => (lang === "ja" ? `製造${dept + 1}課` : `Line ${dept + 1}`);
const partName = (part: number, lang: Language) => (lang === "ja" ? `部品${parts[part]}` : `Part ${parts[part]}`);

function render(s: Spec, lang: Language): Raw {
  const ja = lang === "ja";
  const d = s.day;
  const date = [
    ja ? `${year}/${month}/${d}` : `${month}/${d}/${year}`,
    iso(month, d),
    s.dateV < 0.7 ? (ja ? `${month}月${d}日` : `Nov ${d}`) : `${month}/${d}`,
    `${year}.${pad(month)}.${pad(d)}`,
  ][s.src];
  const n = s.dept + 1;
  const deptVariant = (v: number) =>
    v === 1
      ? ja
        ? `製造${kanji[s.dept]}課`
        : `Line ${words[s.dept]}`
      : v === 2
        ? ja
          ? `製造${wide(String(n))}課`
          : `line ${n}`
        : deptName(s.dept, lang);
  const dept =
    s.src === 2
      ? deptVariant(s.deptV < 0.25 ? 1 : s.deptV < 0.4 ? 2 : 0)
      : s.src === 3
        ? deptVariant(s.deptV < 0.5 ? 2 : 0)
        : deptName(s.dept, lang);
  const part =
    s.src === 2 && s.partV < 0.15
      ? ja
        ? `部品${wide(parts[s.part])}`
        : `part ${parts[s.part].toLowerCase()}`
      : partName(s.part, lang);
  const q = s.qty;
  const qty = [
    q >= 1000 ? grouped(q) : String(q),
    String(q),
    s.qtyV < 0.15
      ? ja
        ? wide(String(q))
        : `${q}pcs`
      : s.qtyV < 0.3
        ? ja
          ? wide(grouped(q))
          : `${q} pcs`
        : String(q),
    ja ? `${q}個` : `${q} pcs`,
  ][s.src];
  return { src: s.src, cells: [date, dept, part, qty] };
}

const cache: Partial<Record<Language, readonly Raw[]>> = {};
export function rawRows(lang: Language) {
  return (cache[lang] ??= november.map((s) => render(s, lang)));
}

const key = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s_-]/g, "");
const deptDictionary = new Map<string, number>(
  [0, 1, 2].flatMap((i) =>
    [`製造${i + 1}課`, `製造${kanji[i]}課`, `line${i + 1}`, `line${words[i]}`].map((alias) => [key(alias), i] as const),
  ),
);

function cleanDate(s: string) {
  const v = s.normalize("NFKC").trim().toLowerCase();
  let m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (m) return iso(Number(m[2]), Number(m[3]));
  m = v.match(/^(\d{1,2})\/(\d{1,2})\/\d{4}$/);
  if (m) return iso(Number(m[1]), Number(m[2]));
  m = v.match(/^(\d{1,2})月(\d{1,2})日$/) ?? v.match(/^(\d{1,2})\/(\d{1,2})$/);
  if (m) return iso(Number(m[1]), Number(m[2]));
  m = v.match(/^([a-z]{3})\s+(\d{1,2})$/);
  if (m && monthNames.includes(m[1])) return iso(monthNames.indexOf(m[1]) + 1, Number(m[2]));
  return null;
}
const cleanDept = (s: string) => deptDictionary.get(key(s)) ?? null;
function cleanPart(s: string) {
  const m = key(s).match(/^(?:部品|part)([a-h])$/);
  return m ? parts.indexOf(m[1].toUpperCase()) : null;
}
function cleanQty(s: string) {
  const v = s.normalize("NFKC").replace(/[,\s]|個|pcs/gi, "");
  return /^\d+$/.test(v) ? Number(v) : null;
}

export function cleanCells(raw: Raw, lang: Language) {
  const [a, b, c, d] = raw.cells;
  const date = cleanDate(a);
  const dept = cleanDept(b);
  const part = cleanPart(c);
  const qty = cleanQty(d);
  if (date === null || dept === null || part === null || qty === null) return null;
  return { date, dept, part, qty, cells: [date, deptName(dept, lang), partName(part, lang), String(qty)] as const };
}

function totalsOf(specs: readonly Spec[]) {
  const sums = [0, 0, 0];
  for (const s of specs) if (!s.copy) sums[s.dept] += s.qty;
  return sums;
}
const prev = totalsOf(october);

function pick(items: readonly Item[]) {
  if (!items.length) return [];
  const firstDup = items.findIndex((i) => i.dup);
  const start = firstDup < 0 ? 0 : items.findIndex((i) => !i.dup && i.clean.join() === items[firstDup].clean.join());
  const order = [1, 2, 3, 0].filter((k) => items.some((i) => i.src === k));
  const out = [items[start]];
  const used = new Set([start]);
  const want = firstDup < 0 ? 7 : 6;
  for (let turn = 0; out.length < want && turn < 40; turn++) {
    const src = order[turn % order.length];
    let best = -1;
    for (let i = start + 1, seen = 0; i < items.length && seen < 6; i++) {
      if (items[i].src !== src || items[i].dup || used.has(i)) continue;
      seen++;
      if (best < 0 || items[i].fixes > items[best].fixes) best = i;
    }
    if (best >= 0) {
      used.add(best);
      out.push(items[best]);
    }
  }
  if (firstDup >= 0) out.splice(5, 0, items[firstDup]);
  return out;
}

export function runPipeline(lang: Language, include: readonly boolean[]): Result {
  const seen = new Set<string>();
  const items: Item[] = [];
  const counts: [number, number, number] = [0, 0, 0];
  const depts = [0, 0, 0];
  const daily = Array.from({ length: daysIn(month) }, () => 0);
  for (const raw of rawRows(lang)) {
    if (!include[raw.src]) continue;
    const c = cleanCells(raw, lang);
    if (!c) continue;
    const k = c.cells.join("|");
    const dup = seen.has(k);
    const fixes = c.cells.filter((v, i) => v !== raw.cells[i]).length;
    items.push({ ...raw, clean: c.cells, dup, fixes });
    if (dup) {
      counts[2]++;
      continue;
    }
    seen.add(k);
    if (c.cells[0] !== raw.cells[0]) counts[0]++;
    counts[1] += c.cells.slice(1).filter((v, i) => v !== raw.cells[i + 1]).length;
    depts[c.dept] += c.qty;
    daily[Number(c.date.slice(8)) - 1] += c.qty;
  }
  const weekly = [0, 1, 2, 3].map((w) => {
    const monday = daily.findIndex((_, i) => weekday(month, i + 1) === 1) + w * 7;
    return daily.slice(monday, monday + 5).reduce((a, b) => a + b, 0);
  });
  return { include, rows: seen.size, counts, sample: pick(items), depts, prev, daily, weekly };
}

export const isWeekend = (day: number) => {
  const wd = weekday(month, day);
  return wd === 0 || wd === 6;
};
export const changeOf = (now: number, before: number) => Math.round(((now - before) / before) * 100);
