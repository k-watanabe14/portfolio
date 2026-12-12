import { describe, expect, it } from "vitest";
import {
  changeOf,
  cleanCells,
  deptName,
  isWeekend,
  rawRows,
  runPipeline,
  type Raw,
} from "@/app/[lang]/_components/demo/platform-data";

const row = (cells: [string, string, string, string], src = 0): Raw => ({ src, cells });

describe("部署の名前", () => {
  it.each([
    [0, "ja", "製造1課"],
    [2, "ja", "製造3課"],
    [0, "en", "Line 1"],
    [2, "en", "Line 3"],
  ] as const)("%d を %s で書くと %s", (dept, lang, name) => {
    expect(deptName(dept, lang)).toBe(name);
  });
});

describe("セルの整え方", () => {
  it.each([
    ["2026/11/2", "2026-11-02"],
    ["11/2/2026", "2026-11-02"],
    ["2026-11-02", "2026-11-02"],
    ["2026.11.02", "2026-11-02"],
    ["11月2日", "2026-11-02"],
    ["11/2", "2026-11-02"],
    ["Nov 2", "2026-11-02"],
    ["Dec 3", "2026-12-03"],
    ["２０２６／１１／２", "2026-11-02"],
  ])("日付 %s は %s", (date, iso) => {
    expect(cleanCells(row([date, "製造1課", "部品A", "10"]), "ja")?.date).toBe(iso);
  });

  it.each([
    ["製造1課", 0],
    ["製造一課", 0],
    ["製造２課", 1],
    ["製造三課", 2],
    ["Line 1", 0],
    ["line 3", 2],
    ["Line Two", 1],
    ["LINE_2", 1],
  ])("部署 %s は %d", (dept, index) => {
    expect(cleanCells(row(["2026/11/2", dept, "部品A", "10"]), "ja")?.dept).toBe(index);
  });

  it.each([
    ["部品A", 0],
    ["部品Ｂ", 1],
    ["Part H", 7],
    ["part c", 2],
  ])("部品 %s は %d", (part, index) => {
    expect(cleanCells(row(["2026/11/2", "製造1課", part, "10"]), "ja")?.part).toBe(index);
  });

  it.each([
    ["410", 410],
    ["1,420", 1420],
    ["１，４２０", 1420],
    ["１０００", 1000],
    ["1480個", 1480],
    ["820pcs", 820],
    ["820 pcs", 820],
    ["820 PCS", 820],
  ])("数量 %s は %d", (qty, n) => {
    expect(cleanCells(row(["2026/11/2", "製造1課", "部品A", qty]), "ja")?.qty).toBe(n);
  });

  it.each([
    ["日付", ["11月", "製造1課", "部品A", "10"]],
    ["月の名前", ["Foo 2", "製造1課", "部品A", "10"]],
    ["部署", ["2026/11/2", "製造4課", "部品A", "10"]],
    ["部品", ["2026/11/2", "製造1課", "part i", "10"]],
    ["数量", ["2026/11/2", "製造1課", "部品A", "十"]],
    ["空の数量", ["2026/11/2", "製造1課", "部品A", ""]],
  ] as const)("%s が読めなければ、行ごと捨てる", (_, cells) => {
    expect(cleanCells(row([...cells]), "ja")).toBeNull();
  });

  it.each([
    ["ja", ["2026-11-03", "製造3課", "部品F", "1000"]],
    ["en", ["2026-11-03", "Line 3", "Part F", "1000"]],
  ] as const)("%s では、整えたセルをその言語の書き方で返す", (lang, cells) => {
    expect(cleanCells(row(["11/3", "製造三課", "部品F", "１０００"]), lang)?.cells).toEqual(cells);
  });

  it("年は読まず、2026年とみなす", () => {
    // current behavior: 年が違っても 2026 になる
    expect(cleanCells(row(["2025/11/2", "製造1課", "部品A", "10"]), "ja")?.date).toBe("2026-11-02");
    expect(cleanCells(row(["11/2/2025", "製造1課", "部品A", "10"]), "ja")?.date).toBe("2026-11-02");
  });

  it("ありえない月日も、そのまま日付にする", () => {
    // current behavior: 月日の範囲を確かめない
    expect(cleanCells(row(["13/40", "製造1課", "部品A", "10"]), "ja")?.date).toBe("2026-13-40");
  });
});

describe("元の行", () => {
  it.each(["ja", "en"] as const)("%s は 1,296 行で、2回目は同じ配列を返す", (lang) => {
    expect(rawRows(lang)).toHaveLength(1296);
    expect(rawRows(lang)).toBe(rawRows(lang));
  });

  it.each([
    ["ja", ["2026/11/2", "製造1課", "部品A", "410"]],
    ["en", ["11/2/2026", "Line 1", "Part A", "410"]],
  ] as const)("%s の最初の行", (lang, cells) => {
    expect(rawRows(lang)[0]).toEqual({ src: 0, cells });
  });
});

const all = [true, true, true, true];
const none = [false, false, false, false];

describe("取り込みの流れ", () => {
  it.each(["ja", "en"] as const)("%s で4つの元をすべて取り込む", (lang) => {
    const result = runPipeline(lang, all);
    expect(result.rows).toBe(1284);
    expect(result.counts).toEqual([859, 874, 12]);
    expect(result.depts).toEqual([329450, 398410, 345160]);
    expect(result.prev).toEqual([316130, 425010, 328720]);
    expect(result.weekly).toEqual([256260, 244980, 256870, 259910]);
    expect(result.daily).toHaveLength(30);
    expect(result.daily.reduce((a, b) => a + b, 0)).toBe(result.depts.reduce((a, b) => a + b, 0));
  });

  it("1つめの元だけを取り込む", () => {
    const result = runPipeline("ja", [true, false, false, false]);
    expect(result.rows).toBe(215);
    expect(result.counts).toEqual([215, 44, 3]);
  });

  it("どの元も取り込まなければ、すべて0で、見本も空", () => {
    const result = runPipeline("ja", none);
    expect(result.rows).toBe(0);
    expect(result.counts).toEqual([0, 0, 0]);
    expect(result.depts).toEqual([0, 0, 0]);
    expect(result.weekly).toEqual([0, 0, 0, 0]);
    expect(result.sample).toEqual([]);
  });

  it("見本は7行で、6行目に重複を置き、その元の行を先頭に置く", () => {
    const { sample } = runPipeline("ja", all);
    expect(sample).toHaveLength(7);
    expect(sample.map((i) => i.dup)).toEqual([false, false, false, false, false, true, false]);
    expect(sample[5].clean).toEqual(sample[0].clean);
    expect(sample.map((i) => i.src)).toEqual([0, 1, 2, 3, 0, 0, 1]);
  });

  it("見本の行には、直したセルの数を持たせる", () => {
    const { sample } = runPipeline("ja", all);
    expect(sample.map((i) => i.fixes)).toEqual([1, 0, 3, 3, 2, 1, 0]);
    expect(sample[2]).toMatchObject({
      cells: ["11/3", "製造三課", "部品F", "１０００"],
      clean: ["2026-11-03", "製造3課", "部品F", "1000"],
    });
  });

  it("同じ設定なら、同じ結果を返す", () => {
    const include = [true, false, true, true];
    expect(runPipeline("en", include)).toEqual(runPipeline("en", include));
  });
});

describe("週末", () => {
  it.each([
    [1, true],
    [2, false],
    [6, false],
    [7, true],
    [30, false],
  ])("11月%d日は週末か：%s", (day, weekend) => {
    expect(isWeekend(day)).toBe(weekend);
  });
});

describe("前月からの変化", () => {
  it.each([
    [110, 100, 10],
    [95, 100, -5],
    [1, 3, -67],
    [100, 100, 0],
  ])("%d と %d なら %d%", (now, before, change) => {
    expect(changeOf(now, before)).toBe(change);
  });

  it("前月が0なら、数にならない", () => {
    // current behavior: 0 で割る
    expect(changeOf(5, 0)).toBe(Infinity);
    expect(changeOf(0, 0)).toBeNaN();
  });
});
