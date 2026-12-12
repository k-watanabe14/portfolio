import { describe, expect, it } from "vitest";
import { en, ja } from "@/app/[lang]/_components/demo/documents-corpus";
import { analyze, centerTerm, cooccur, hash } from "@/app/[lang]/_components/demo/documents-model";
import { random } from "@/app/[lang]/_components/demo/random";

describe("種つきの乱数", () => {
  it("同じ種なら同じ列を返し、0 以上 1 未満に収まる", () => {
    const a = random(1);
    const b = random(1);
    const xs = Array.from({ length: 1000 }, () => a());
    expect(xs).toEqual(Array.from({ length: 1000 }, () => b()));
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...xs)).toBeLessThan(1);
  });

  it("種 1 の最初の3つ", () => {
    const r = random(1);
    expect([r(), r(), r()]).toEqual([0.6270739405881613, 0.002735721180215478, 0.5274470399599522]);
  });

  it("種が違えば列も違う", () => {
    expect(random(1)()).not.toBe(random(2)());
  });
});

describe("文字列のハッシュ", () => {
  it.each([
    ["", 2166136261],
    ["a", 3826002220],
    ["あ", 3341101957],
  ])("%j は %d", (s, out) => {
    expect(hash(s)).toBe(out);
  });
});

const models = { ja: analyze(ja), en: analyze(en) };

describe.each([
  ["ja", [64, 46, 38, 36, 32, 26]],
  ["en", [63, 46, 38, 36, 32, 27]],
] as const)("%s の問い合わせの分析", (lang, sizes) => {
  const model = models[lang];

  it("242件を6つのまとまりに、大きい順に分ける", () => {
    expect(model.lines).toHaveLength(242);
    expect(model.clusters.map((c) => c.n)).toEqual(sizes);
  });

  it("どの問い合わせも、ちょうど1つのまとまりに入る", () => {
    const all = model.clusters.flatMap((c) => c.members).sort((a, b) => a - b);
    expect(all).toEqual(model.lines.map((_, i) => i));
    model.clusters.forEach((c, k) => {
      for (const i of c.members) expect(model.of[i]).toBe(k);
    });
  });

  it("まとまりごとに、特徴の語を3つ持つ", () => {
    for (const c of model.clusters) {
      expect(c.words).toHaveLength(3);
      for (const w of c.words) expect(model.terms).toContain(w);
    }
  });

  it("点は画面の内側に置く", () => {
    for (const p of model.at) {
      expect(p.x).toBeGreaterThanOrEqual(2);
      expect(p.x).toBeLessThanOrEqual(98);
      expect(p.y).toBeGreaterThanOrEqual(3);
      expect(p.y).toBeLessThanOrEqual(97);
      expect(p.x0).toBeGreaterThanOrEqual(3);
      expect(p.x0).toBeLessThanOrEqual(97);
    }
  });

  it("問い合わせの番号は、増える一方で重ならない", () => {
    expect(model.ids.slice(0, 3)).toEqual([10233, 10235, 10238]);
    for (let i = 1; i < model.ids.length; i++) expect(model.ids[i]).toBeGreaterThan(model.ids[i - 1]);
  });

  it("2回分析しても、同じ結果になる", () => {
    const again = analyze(lang === "ja" ? ja : en);
    expect(again.lines).toEqual(model.lines);
    expect(again.of).toEqual(model.of);
    expect(again.clusters).toEqual(model.clusters);
    expect(again.at).toEqual(model.at);
  });
});

describe("特徴の語", () => {
  it.each([
    [
      "ja",
      [
        ["配送", "再配達", "遅延"],
        ["支払い", "料金", "カード"],
        ["書類", "解約", "手続き"],
        ["画面", "エラー", "ログイン"],
        ["変更", "登録", "住所"],
        ["交換", "破損", "箱"],
      ],
    ],
    [
      "en",
      [
        ["delivery", "redelivery", "delay"],
        ["payment", "fee", "confirm"],
        ["cancel", "forms", "mail"],
        ["screen", "login", "error"],
        ["register", "change", "address"],
        ["exchange", "damage", "box"],
      ],
    ],
  ] as const)("%s", (lang, words) => {
    expect(models[lang].clusters.map((c) => c.words)).toEqual(words);
  });
});

describe("一緒に出る語", () => {
  it.each([
    [
      "ja",
      [
        ["遅延", 1],
        ["再配達", 0.95],
        ["到着予定", 0.73],
        ["日時", 0.67],
        ["追跡", 0.58],
        ["理由", 0.56],
      ],
    ],
    [
      "en",
      [
        ["delay", 1],
        ["redelivery", 0.95],
        ["time slot", 0.67],
        ["arrival", 0.61],
        ["tracking", 0.58],
        ["reason", 0.56],
      ],
    ],
  ] as const)("%s の最大のまとまりで、特徴の1語目と一緒に出る語", (lang, want) => {
    const model = models[lang];
    const center = model.terms.indexOf(model.clusters[0].words[0]);
    expect(cooccur(model, 0, center)).toEqual(want);
  });
});

describe("中心の語", () => {
  it.each([
    ["ja", 0, "", "配送"],
    ["ja", 0, "zzz", "配送"],
    ["ja", 0, "再配達", "再配達"],
    ["ja", 1, "カード", "カード"],
    ["en", 0, "track", "tracking"],
  ] as const)("%s のまとまり %d で %j を探すと %s", (lang, k, q, term) => {
    const model = models[lang];
    expect(model.terms[centerTerm(model, k, q)]).toBe(term);
  });
});
