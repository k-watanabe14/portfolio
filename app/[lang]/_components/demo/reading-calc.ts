export const fields = ["issuer", "date", "total", "due"] as const;
export type Field = (typeof fields)[number];
export type Source = "ocr" | "ai";

export type Item = {
  id: string;
  x: number;
  y: number;
  w: number;
  s?: number;
  b?: boolean;
  a?: "r" | "c";
  u?: boolean;
  f?: Field;
  role?: "amount" | "subtotal" | "tax";
  tg?: "l" | "r";
  text: string;
};
type Line = { name: string; qty: number; unit: number };
type Noise = { by: Source; field: Field; kind: "shape" | "digit"; seed: number };
export type Doc = {
  items: Item[];
  rules: number[][];
  stamp?: { x: number; y: number };
  noise: Noise[];
};

export const money = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const subtotalOf = (lines: Line[]) => lines.reduce((s, l) => s + l.qty * l.unit, 0);
const taxOf = (subtotal: number) => Math.floor(subtotal / 10);

type Draft = Omit<Item, "id">;
const at = (x: number, y: number, w: number, text: string, o: Partial<Draft> = {}): Draft => ({ x, y, w, text, ...o });
const ids = (items: Draft[]): Item[] => items.map((it, i) => ({ ...it, id: `t${i}` }));

function invoice(): Doc {
  const lines: Line[] = [
    { name: "作業費A", qty: 1, unit: 90000 },
    { name: "作業費B", qty: 3, unit: 9000 },
  ];
  const sub = subtotalOf(lines);
  const tax = taxOf(sub);
  return {
    items: ids([
      at(70, 4, 23, "No. 2026-1031", { s: 1.9, a: "r" }),
      at(0, 9, 100, "請　求　書", { s: 5.4, b: true, a: "c" }),
      at(7, 20, 50, "株式会社サンプル商事 御中", { s: 3.1, b: true, u: true }),
      at(60, 20, 33, "請求日 2026/10/31", { s: 2.3, a: "r", f: "date" }),
      at(7, 27.5, 46, "下記のとおりご請求申し上げます。", { s: 2.1 }),
      at(60, 26, 25, "見本工業株式会社", { s: 2.7, b: true, f: "issuer" }),
      at(60, 30.5, 25, "〒000-0000 東京都○○区1-2-3", { s: 1.7 }),
      at(60, 33.5, 25, "TEL 03-0000-0000", { s: 1.7 }),
      at(7, 34, 20, "ご請求金額", { s: 2.2 }),
      at(7, 38, 40, `¥${money(sub + tax)} -`, { s: 4.6, b: true, u: true, f: "total", tg: "r" }),
      at(8, 49.5, 40, "品名", { s: 2, b: true }),
      at(54, 49.5, 9, "数量", { s: 2, b: true, a: "r" }),
      at(64, 49.5, 13, "単価", { s: 2, b: true, a: "r" }),
      at(78, 49.5, 14, "金額", { s: 2, b: true, a: "r" }),
      ...lines.flatMap((l, i) => {
        const y = 55.5 + i * 5.5;
        return [
          at(8, y, 40, l.name, { s: 2.1 }),
          at(54, y, 9, String(l.qty), { s: 2.1, a: "r" }),
          at(64, y, 13, money(l.unit), { s: 2.1, a: "r" }),
          at(78, y, 14, money(l.qty * l.unit), { s: 2.1, a: "r", role: "amount" }),
        ];
      }),
      at(58, 70, 18, "小計", { s: 2.1 }),
      at(78, 70, 14, money(sub), { s: 2.1, a: "r", role: "subtotal" }),
      at(58, 74.5, 18, "消費税 10%", { s: 2.1 }),
      at(78, 74.5, 14, money(tax), { s: 2.1, a: "r", role: "tax" }),
      at(58, 79, 18, "合計", { s: 2.3, b: true }),
      at(78, 79, 14, money(sub + tax), { s: 2.3, b: true, a: "r" }),
      at(7, 88, 40, "支払期限 2026/11/30", { s: 2.3, b: true, f: "due" }),
      at(7, 92.5, 60, "振込先 ○○銀行 ○○支店 普通 0000000", { s: 1.9 }),
      at(7, 100, 12, "備考", { s: 1.9, b: true }),
    ]),
    rules: [
      [7, 48, 86],
      [7, 53.5, 86],
      [7, 59, 86],
      [7, 64.5, 86],
      [56, 83, 37],
    ],
    stamp: { x: 85, y: 25.5 },
    noise: [{ by: "ai", field: "total", kind: "digit", seed: 9 }],
  };
}

function delivery(): Doc {
  const lines: Line[] = [
    { name: "部品 X-100", qty: 20, unit: 1500 },
    { name: "部品 X-200", qty: 8, unit: 2300 },
    { name: "梱包材", qty: 1, unit: 1000 },
  ];
  const sub = subtotalOf(lines);
  const tax = taxOf(sub);
  return {
    items: ids([
      at(7, 6, 44, "テスト物産株式会社", { s: 3.4, b: true, f: "issuer" }),
      at(7, 11, 44, "〒000-0000 大阪府○○市1-2", { s: 1.8 }),
      at(7, 14, 44, "TEL 06-0000-0000", { s: 1.8 }),
      at(56, 6, 37, "納 品 書", { s: 5, b: true, a: "r" }),
      at(52, 14, 41, "納品日：2026年11月5日", { s: 2.2, a: "r", f: "date", tg: "l" }),
      at(7, 25, 50, "株式会社サンプル商事 様", { s: 3, b: true, u: true }),
      at(7, 31, 60, "下記のとおり納品いたしました。", { s: 2.1 }),
      at(8, 39.5, 30, "品番・品名", { s: 2, b: true }),
      at(50, 39.5, 10, "数量", { s: 2, b: true, a: "r" }),
      at(62, 39.5, 14, "単価", { s: 2, b: true, a: "r" }),
      at(78, 39.5, 14, "金額", { s: 2, b: true, a: "r" }),
      ...lines.flatMap((l, i) => {
        const y = 45 + i * 5;
        return [
          at(8, y, 40, l.name, { s: 2.1 }),
          at(50, y, 10, String(l.qty), { s: 2.1, a: "r" }),
          at(62, y, 14, money(l.unit), { s: 2.1, a: "r" }),
          at(78, y, 14, money(l.qty * l.unit), { s: 2.1, a: "r", role: "amount" }),
        ];
      }),
      at(56, 63, 20, "小計", { s: 2.1 }),
      at(78, 63, 14, money(sub), { s: 2.1, a: "r", role: "subtotal" }),
      at(56, 67, 20, "消費税", { s: 2.1 }),
      at(78, 67, 14, money(tax), { s: 2.1, a: "r", role: "tax" }),
      at(48, 72.5, 45, `合計（税込） ${money(sub + tax)}円`, { s: 3.2, b: true, a: "r", f: "total", tg: "l" }),
      at(7, 84, 50, "お支払期日：2026年11月30日", { s: 2.2, f: "due" }),
      at(7, 88.5, 60, "※ 検収後、請求書を別途お送りします。", { s: 1.9 }),
    ]),
    rules: [
      [7, 38, 86],
      [7, 43.5, 86],
      [7, 48.5, 86],
      [7, 53.5, 86],
      [7, 58.5, 86],
      [48, 71, 45],
    ],
    noise: [{ by: "ocr", field: "total", kind: "shape", seed: 7 }],
  };
}

function bill(): Doc {
  const lines: Line[] = [
    { name: "設計作業　一式", qty: 1, unit: 600000 },
    { name: "試作　2台", qty: 2, unit: 175000 },
  ];
  const sub = subtotalOf(lines);
  const tax = taxOf(sub);
  return {
    items: ids([
      at(7, 7, 40, "御請求書", { s: 4.6, b: true }),
      at(60, 7, 33, "発行日　2026.11.10", { s: 2.1, a: "r", f: "date", tg: "l" }),
      at(60, 11, 33, "お支払期限　2026.12.25", { s: 2.1, a: "r", f: "due", tg: "l" }),
      at(52, 16.5, 41, `ご請求額　¥${money(sub + tax)}`, { s: 3.1, b: true, a: "r", f: "total", tg: "l" }),
      at(7, 16, 40, "株式会社サンプル商事 御中", { s: 2.6, b: true }),
      at(7, 21, 40, "件名：試作機の設計と製作", { s: 2 }),
      at(8, 31.5, 40, "内容", { s: 2, b: true }),
      at(78, 31.5, 14, "金額", { s: 2, b: true, a: "r" }),
      ...lines.flatMap((l, i) => {
        const y = 37 + i * 5;
        return [
          at(8, y, 50, l.name, { s: 2.1 }),
          at(78, y, 14, money(l.qty * l.unit), { s: 2.1, a: "r", role: "amount" }),
        ];
      }),
      at(56, 50, 20, "小計", { s: 2.1 }),
      at(78, 50, 14, money(sub), { s: 2.1, a: "r", role: "subtotal" }),
      at(56, 54, 20, "消費税 10%", { s: 2.1 }),
      at(78, 54, 14, money(tax), { s: 2.1, a: "r", role: "tax" }),
      at(7, 64, 70, "お振込手数料は貴社にてご負担ください。", { s: 1.9 }),
      at(7, 111, 50, "株式会社サンプル製作所", { s: 2.8, b: true, f: "issuer" }),
      at(7, 115.5, 60, "〒000-0000 愛知県○○市3-4-5　TEL 052-000-0000", { s: 1.7 }),
    ]),
    rules: [
      [7, 30, 86],
      [7, 35.5, 86],
      [7, 40.5, 86],
      [7, 45.5, 86],
      [7, 109, 86],
    ],
    noise: [{ by: "ocr", field: "date", kind: "digit", seed: 4 }],
  };
}

export const docs: Doc[] = [invoice(), delivery(), bill()];

function random(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const confusions: Record<Noise["kind"], Record<string, string>> = {
  shape: { "0": "O", "1": "l", "5": "S", "8": "B" },
  digit: { "0": "8", "1": "7", "2": "7", "3": "8", "4": "9", "5": "6", "6": "5", "7": "1", "8": "3", "9": "4" },
};

export function misread(text: string, kind: Noise["kind"], seed: number) {
  const table = confusions[kind];
  const chars = [...text];
  const spots = chars.flatMap((c, i) => (table[c] ? [i] : []));
  if (!spots.length) return text;
  const i = spots[Math.floor(random(seed)() * spots.length)];
  chars[i] = table[chars[i]];
  return chars.join("");
}

const pad = (n: number) => String(n).padStart(2, "0");
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export type Parsed = { raw: string; value: string | null };

export function parseDate(text: string): Parsed {
  const m = text.match(/([0-9A-Za-z]{4})\s*[/.年-]\s*([0-9A-Za-z]{1,2})\s*[/.月-]\s*([0-9A-Za-z]{1,2})日?/);
  if (!m) return { raw: text.trim(), value: null };
  const raw = m[0];
  if (![m[1], m[2], m[3]].every((p) => /^\d+$/.test(p))) return { raw, value: null };
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1 || d > daysIn(y, mo)) return { raw, value: null };
  return { raw, value: `${y}-${pad(mo)}-${pad(d)}` };
}

export function parseMoney(text: string): Parsed {
  const runs = text.match(/[0-9A-Za-z][0-9A-Za-z,]*/g);
  if (!runs) return { raw: text.trim(), value: null };
  const raw = runs[runs.length - 1].replace(/,$/, "");
  if (!/^(\d{1,3}(,\d{3})*|\d+)$/.test(raw)) return { raw, value: null };
  return { raw, value: money(Number(raw.replace(/,/g, ""))) };
}

export const parseField = (field: Field, text: string): Parsed =>
  field === "total"
    ? parseMoney(text)
    : field === "issuer"
      ? { raw: text.trim(), value: text.trim() || null }
      : parseDate(text);

const amountOf = (value: string | null) => (value === null ? null : Number(value.replace(/,/g, "")));
const dayOf = (value: string | null) => {
  if (value === null) return null;
  const [y, m, d] = value.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
};

export type Ledger = {
  amounts: (number | null)[];
  subtotal: number | null;
  tax: number | null;
  tokens: Record<"amounts" | "subtotal" | "tax", string[]>;
};

export type Reading = {
  ocr: Record<string, string>;
  ai: Record<Field, { value: string; anchor: string }>;
  ledger: Ledger;
};

export function read(doc: Doc): Reading {
  const ocr: Record<string, string> = {};
  for (const it of doc.items) {
    const noise = doc.noise.find((n) => n.by === "ocr" && n.field === it.f);
    ocr[it.id] = noise ? misread(it.text, noise.kind, noise.seed) : it.text;
  }
  const ai = {} as Reading["ai"];
  for (const f of fields) {
    const anchor = doc.items.find((it) => it.f === f)!;
    const truth = parseField(f, anchor.text).value ?? anchor.text;
    const noise = doc.noise.find((n) => n.by === "ai" && n.field === f);
    ai[f] = { value: noise ? misread(truth, noise.kind, noise.seed) : truth, anchor: anchor.id };
  }
  const by = (role: Item["role"]) => doc.items.filter((it) => it.role === role);
  const num = (it: Item | undefined) => (it ? amountOf(parseMoney(ocr[it.id]).value) : null);
  return {
    ocr,
    ai,
    ledger: {
      amounts: by("amount").map(num),
      subtotal: num(by("subtotal")[0]),
      tax: num(by("tax")[0]),
      tokens: {
        amounts: by("amount").map((it) => it.id),
        subtotal: by("subtotal").map((it) => it.id),
        tax: by("tax").map((it) => it.id),
      },
    },
  };
}

export type Values = Record<Field, string | null>;
export type CheckKey = "lines" | "tax" | "total" | "term";
export type Check = { key: CheckKey; ok: boolean | null; shown: number | null; fields: Field[]; tokens: string[] };

export function checks(r: Reading, v: Values): Check[] {
  const { amounts, subtotal, tax, tokens } = r.ledger;
  const sum = amounts.every((a) => a !== null) ? amounts.reduce<number>((s, a) => s + a!, 0) : null;
  const due = subtotal === null ? null : Math.floor(subtotal / 10);
  const total = subtotal === null || tax === null ? null : subtotal + tax;
  const given = amountOf(v.total);
  const from = dayOf(v.date);
  const to = dayOf(v.due);
  const term = from === null || to === null ? null : to - from;
  const anchor = (f: Field) => r.ai[f].anchor;
  return [
    {
      key: "lines",
      ok: sum === null || subtotal === null ? null : sum === subtotal,
      shown: sum,
      fields: [],
      tokens: [...tokens.amounts, ...tokens.subtotal],
    },
    {
      key: "tax",
      ok: due === null || tax === null ? null : due === tax,
      shown: due,
      fields: [],
      tokens: [...tokens.subtotal, ...tokens.tax],
    },
    {
      key: "total",
      ok: total === null || given === null ? null : total === given,
      shown: total,
      fields: ["total"],
      tokens: [...tokens.subtotal, ...tokens.tax, anchor("total")],
    },
    {
      key: "term",
      ok: term === null ? null : term >= 0,
      shown: term,
      fields: ["date", "due"],
      tokens: [anchor("date"), anchor("due")],
    },
  ];
}

export type Merge = {
  field: Field;
  ocr: Parsed;
  ai: Parsed;
  auto: Source | null;
  how: "match" | "check" | "pending";
};

export function reconcile(r: Reading): Record<Field, Merge> {
  const ocr = {} as Record<Field, Parsed>;
  const ai = {} as Record<Field, Parsed>;
  for (const f of fields) {
    ocr[f] = parseField(f, r.ocr[r.ai[f].anchor]);
    ai[f] = parseField(f, r.ai[f].value);
  }
  const agreed = Object.fromEntries(
    fields.map((f) => [f, ocr[f].value !== null && ocr[f].value === ai[f].value ? ocr[f].value : null]),
  ) as Values;
  const out = {} as Record<Field, Merge>;
  for (const f of fields) {
    if (agreed[f] !== null) {
      out[f] = { field: f, ocr: ocr[f], ai: ai[f], auto: "ocr", how: "match" };
      continue;
    }
    const passing = (["ocr", "ai"] as const).filter((src) => {
      const value = (src === "ocr" ? ocr : ai)[f].value;
      if (value === null) return false;
      const related = checks(r, { ...agreed, [f]: value }).filter((c) => c.fields.includes(f));
      return related.length > 0 && related.every((c) => c.ok === true);
    });
    out[f] =
      passing.length === 1
        ? { field: f, ocr: ocr[f], ai: ai[f], auto: passing[0], how: "check" }
        : { field: f, ocr: ocr[f], ai: ai[f], auto: null, how: "pending" };
  }
  return out;
}
