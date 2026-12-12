import { describe, expect, it } from "vitest";
import {
  checks,
  docs,
  misread,
  money,
  parseDate,
  parseField,
  parseMoney,
  read,
  reconcile,
  type Values,
} from "@/app/[lang]/_components/demo/reading-calc";

describe("金額の3桁区切り", () => {
  it.each([
    [0, "0"],
    [999, "999"],
    [1000, "1,000"],
    [1045000, "1,045,000"],
  ])("%d は %s", (n, out) => {
    expect(money(n)).toBe(out);
  });
});

describe("日付の読み取り", () => {
  it.each([
    ["請求日 2026/10/31", "2026/10/31", "2026-10-31"],
    ["納品日：2026年11月5日", "2026年11月5日", "2026-11-05"],
    ["発行日　2026.11.10", "2026.11.10", "2026-11-10"],
    ["2026-1-2", "2026-1-2", "2026-01-02"],
    ["2026 / 12 / 25", "2026 / 12 / 25", "2026-12-25"],
    ["2024/2/29", "2024/2/29", "2024-02-29"],
  ])("%s は %s を拾い、%s にする", (text, raw, value) => {
    expect(parseDate(text)).toEqual({ raw, value });
  });

  it.each([
    ["月が0", "2026/0/10", "2026/0/10"],
    ["月が13", "2026/13/1", "2026/13/1"],
    ["日が0", "2026/11/0", "2026/11/0"],
    ["4月31日", "2026/4/31", "2026/4/31"],
    ["うるう年でない2月29日", "2026/2/29", "2026/2/29"],
    ["数字に英字が混じる", "2026.1l.10", "2026.1l.10"],
  ])("%s なら、拾った文字を返し、値は無い", (_, text, raw) => {
    expect(parseDate(text)).toEqual({ raw, value: null });
  });

  it("日付の形が無ければ、前後の空白を除いた全体を返す", () => {
    expect(parseDate("  日付なし  ")).toEqual({ raw: "日付なし", value: null });
  });
});

describe("金額の読み取り", () => {
  it.each([
    ["¥178,700 -", "178,700", "178,700"],
    ["合計（税込） 54,340円", "54,340", "54,340"],
    ["ご請求額　¥1,045,000", "1,045,000", "1,045,000"],
    ["1000", "1000", "1,000"],
    ["100,", "100", "100"],
    ["No. 2026-1031", "1031", "1,031"],
  ])("%s は %s を拾い、%s にする", (text, raw, value) => {
    expect(parseMoney(text)).toEqual({ raw, value });
  });

  it.each([
    ["英字が混じる", "S4,340", "S4,340"],
    ["区切りの位置が違う", "12,34", "12,34"],
  ])("%s なら、拾った文字を返し、値は無い", (_, text, raw) => {
    expect(parseMoney(text)).toEqual({ raw, value: null });
  });

  it.each([
    ["", ""],
    ["  ¥ -  ", "¥ -"],
  ])("数字が無い %j は、前後の空白を除いた全体を返す", (text, raw) => {
    expect(parseMoney(text)).toEqual({ raw, value: null });
  });
});

describe("欄ごとの読み取り", () => {
  it.each([
    ["issuer", "  見本工業株式会社 ", { raw: "見本工業株式会社", value: "見本工業株式会社" }],
    ["issuer", "   ", { raw: "", value: null }],
    ["total", "¥1,000", { raw: "1,000", value: "1,000" }],
    ["date", "2026/11/30", { raw: "2026/11/30", value: "2026-11-30" }],
    ["due", "2026年12月1日", { raw: "2026年12月1日", value: "2026-12-01" }],
  ] as const)("%s の %j", (field, text, out) => {
    expect(parseField(field, text)).toEqual(out);
  });
});

describe("読み違い", () => {
  it.each([
    ["128,700", "digit", 9, "178,700"],
    ["54,340", "shape", 7, "S4,340"],
    ["2026.11.10", "digit", 4, "2026.11.18"],
  ] as const)("%s を %s・種 %d で読み違えると %s", (text, kind, seed, out) => {
    expect(misread(text, kind, seed)).toBe(out);
  });

  it("読み違える文字が無ければ、そのまま返す", () => {
    expect(misread("abc", "shape", 1)).toBe("abc");
  });

  it.each([1, 2, 3, 42])("種 %d でも、変わるのは1文字だけ", (seed) => {
    const text = "1,045,000";
    const out = misread(text, "digit", seed);
    const diff = [...text].filter((c, i) => c !== out[i]).length;
    expect(diff).toBe(1);
  });
});

describe("見本の書類", () => {
  it.each([
    [0, { amounts: [90000, 27000], subtotal: 117000, tax: 11700 }],
    [1, { amounts: [30000, 18400, 1000], subtotal: 49400, tax: 4940 }],
    [2, { amounts: [600000, 350000], subtotal: 950000, tax: 95000 }],
  ])("%d 枚目の明細・小計・税を読む", (i, ledger) => {
    expect(read(docs[i]).ledger).toMatchObject(ledger);
  });

  it.each([
    [0, { issuer: "見本工業株式会社", date: "2026-10-31", total: "178,700", due: "2026-11-30" }],
    [1, { issuer: "テスト物産株式会社", date: "2026-11-05", total: "54,340", due: "2026-11-30" }],
    [2, { issuer: "株式会社サンプル製作所", date: "2026-11-10", total: "1,045,000", due: "2026-12-25" }],
  ])("%d 枚目を AI が読んだ値", (i, values) => {
    const { ai } = read(docs[i]);
    expect(Object.fromEntries(Object.entries(ai).map(([f, v]) => [f, v.value]))).toEqual(values);
  });
});

describe("突き合わせ", () => {
  it.each([
    [0, { issuer: ["ocr", "match"], date: ["ocr", "match"], total: ["ocr", "check"], due: ["ocr", "match"] }],
    [1, { issuer: ["ocr", "match"], date: ["ocr", "match"], total: ["ai", "check"], due: ["ocr", "match"] }],
    [2, { issuer: ["ocr", "match"], date: [null, "pending"], total: ["ocr", "match"], due: ["ocr", "match"] }],
  ])("%d 枚目は、欄ごとにどちらを採るかと、その決め方", (i, want) => {
    const merged = reconcile(read(docs[i]));
    expect(Object.fromEntries(Object.entries(merged).map(([f, m]) => [f, [m.auto, m.how]]))).toEqual(want);
  });

  it("1枚目の合計は、OCR と AI で食い違い、検算の通る OCR を採る", () => {
    const { total } = reconcile(read(docs[0]));
    expect(total.ocr.value).toBe("128,700");
    expect(total.ai.value).toBe("178,700");
  });

  it("3枚目の発行日は、どちらも検算を通るので、決めずに残す", () => {
    const { date } = reconcile(read(docs[2]));
    expect(date.ocr.value).toBe("2026-11-18");
    expect(date.ai.value).toBe("2026-11-10");
  });
});

describe("検算", () => {
  const reading = read(docs[0]);
  const good: Values = { issuer: "見本工業株式会社", date: "2026-10-31", total: "128,700", due: "2026-11-30" };
  const summary = (v: Values) => checks(reading, v).map((c) => [c.key, c.ok, c.shown]);

  it("正しい値なら、すべて通る", () => {
    expect(summary(good)).toEqual([
      ["lines", true, 117000],
      ["tax", true, 11700],
      ["total", true, 128700],
      ["term", true, 30],
    ]);
  });

  it.each([
    ["合計が違う", { ...good, total: "178,700" }, "total", false],
    ["合計が無い", { ...good, total: null }, "total", null],
    ["支払期限が発行日より前", { ...good, due: "2026-10-30" }, "term", false],
    ["支払期限が発行日と同じ日", { ...good, due: "2026-10-31" }, "term", true],
    ["発行日が無い", { ...good, date: null }, "term", null],
  ] as const)("%s なら、%s の結果は %s", (_, values, key, ok) => {
    expect(checks(reading, values).find((c) => c.key === key)?.ok).toBe(ok);
  });

  it("明細が読めなければ、明細の検算は決めない", () => {
    const broken = { ...reading, ledger: { ...reading.ledger, amounts: [90000, null] } };
    expect(checks(broken, good).find((c) => c.key === "lines")).toMatchObject({ ok: null, shown: null });
  });

  it("どの検算も、どの欄と、紙のどこに関わるかを持つ", () => {
    expect(checks(reading, good).map((c) => [c.key, c.fields, c.tokens])).toEqual([
      ["lines", [], ["t17", "t21", "t23"]],
      ["tax", [], ["t23", "t25"]],
      ["total", ["total"], ["t23", "t25", "t9"]],
      ["term", ["date", "due"], ["t3", "t28"]],
    ]);
  });
});
