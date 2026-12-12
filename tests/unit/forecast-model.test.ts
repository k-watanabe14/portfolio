import { describe, expect, it } from "vitest";
import { noise, quantile, smooth, widen, type Day, type Settings } from "@/app/[lang]/_components/demo/forecast-model";

describe("決まった揺らぎ", () => {
  it.each([
    [[], -0.026],
    [[1], -0.09],
    [[1, 2], 0.538],
    [[2, 1], 0.657],
  ])("noise(%j) は %d", (args, out) => {
    expect(noise(...args)).toBeCloseTo(out, 10);
  });

  it("同じ引数なら同じ値を返し、-1 から 1 に収まる", () => {
    const values = Array.from({ length: 2000 }, (_, i) => noise(i, 3));
    expect(values).toEqual(Array.from({ length: 2000 }, (_, i) => noise(i, 3)));
    expect(Math.min(...values)).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...values)).toBeLessThanOrEqual(1);
  });
});

describe("分位点", () => {
  it.each([
    [[], 0.5, 1],
    [[5], 0.9, 5],
    [[1, 2, 3, 4], 0, 1],
    [[1, 2, 3, 4], 1, 4],
    [[1, 2, 3, 4], 0.5, 2.5],
    [[4, 1, 3, 2], 0.5, 2.5],
    [[0, 10], 0.1, 1],
    [[1, 2, 3, 4, 5], 0.9, 4.6],
  ])("%j の %d 分位は %d", (xs, q, out) => {
    expect(quantile(xs, q)).toBeCloseTo(out, 10);
  });

  it("渡した配列を並べ替えない", () => {
    const xs = [3, 1, 2];
    quantile(xs, 0.5);
    expect(xs).toEqual([3, 1, 2]);
  });
});

describe("予測の幅の広がり", () => {
  it.each([
    [0, 1],
    [1, Math.sqrt(1.35)],
    [10, Math.sqrt(4.5)],
  ])("%d 日先は %d 倍", (k, out) => {
    expect(widen(k)).toBeCloseTo(out, 10);
  });
});

const settings: Settings = { alpha: 0.3, beta: 0.1, gamma: 0.1, phi: 0.9, events: true, stockouts: true };
const weekday = (i: number) => i % 7;
const flat: Day[] = Array.from({ length: 28 }, () => ({ y: 10 }));
const at = (i: number, day: Day) => flat.map((d, j) => (j === i ? day : d));

describe("指数平滑", () => {
  it("一定の売上なら、当てはめも予測も同じ値で、幅は下限", () => {
    const fit = smooth(flat, 0, weekday, settings);
    expect(fit.fitted).toHaveLength(28);
    for (const f of fit.fitted) expect(f).toBeCloseTo(10, 10);
    expect(fit.ahead(1)).toBeCloseTo(10, 10);
    expect(fit.ahead(7)).toBeCloseTo(10, 10);
    expect(fit.spread(0)).toEqual({ lo: 0.04, hi: 0.04 });
  });

  it("先頭の値の無い日は、当てはめも空のまま", () => {
    const fit = smooth([{ y: null }, { y: null }, ...flat], 0, weekday, settings);
    expect(fit.fitted.slice(0, 3)).toEqual([null, null, 10]);
  });

  it("催しの日の伸びを覚え、催しの日の予測に掛ける", () => {
    const fit = smooth(at(20, { y: 20, event: true }), 0, weekday, settings);
    expect(fit.fitted[21]).toBeCloseTo(10, 10);
    expect(fit.ahead(1)).toBeCloseTo(10, 10);
    expect(fit.ahead(1, true)).toBeCloseTo(13.3333, 3);
  });

  it("催しを扱わない設定なら、催しの日も普通の日として学ぶ", () => {
    const fit = smooth(at(20, { y: 20, event: true }), 0, weekday, { ...settings, events: false });
    expect(fit.fitted[21]).toBeCloseTo(13.27, 10);
    expect(fit.ahead(1, true)).toBe(fit.ahead(1));
  });

  it("欠品の日は学ばない", () => {
    const fit = smooth(at(20, { y: 0, stockout: true }), 0, weekday, settings);
    expect(fit.fitted[21]).toBeCloseTo(10, 10);
    expect(fit.ahead(1)).toBeCloseTo(10, 10);
  });

  it("欠品を扱わない設定なら、欠品の日の0も学ぶ", () => {
    const fit = smooth(at(20, { y: 0, stockout: true }), 0, weekday, { ...settings, stockouts: false });
    expect(fit.fitted[21]).toBeCloseTo(6.73, 10);
  });

  it("事前の水準があれば、そこから始め、最初の2週は launchAlpha で学ぶ", () => {
    const prior = { level: 20, season: [1, 1, 1, 1, 1, 1, 1] };
    const fit = smooth(flat, 0, weekday, { ...settings, prior, launchAlpha: 0.8 });
    expect(fit.fitted[0]).toBe(20);
    expect(fit.fitted[1]).toBeCloseTo(11.28, 10);
    expect(fit.ahead(1)).toBeCloseTo(9.8477, 3);
  });

  it("週の形が2週続けて同じなら、曜日の差を予測に残す", () => {
    const days = Array.from({ length: 28 }, (_, i) => ({ y: i % 7 >= 5 ? 20 : 10 }));
    const fit = smooth(days, 0, weekday, settings);
    expect(fit.ahead(6) / fit.ahead(5)).toBeGreaterThan(1.8);
    expect(fit.spread(0).lo).toBeCloseTo(0.122, 3);
    expect(fit.spread(0).hi).toBeCloseTo(0.0683, 3);
  });

  it("ばらつきが大きくても、幅は上限で止まる", () => {
    const days = Array.from({ length: 28 }, (_, i) => ({ y: 10 * (1 + noise(i)) }));
    expect(smooth(days, 0, weekday, settings).spread(0)).toEqual({ lo: 0.6, hi: 0.8 });
  });
});
