import { describe, expect, it } from "vitest";
import { FRAMES, GROUND, RUN_STRIDE, bikeFrames, runFrames, swimFrames } from "@/app/[lang]/profile/athletes";

type P = [number, number];
const points = (d: string): P[] => {
  const n = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]]);
};
// 真下を 0、前を正とした向き（度）
const angle = (a: P, b: P) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;
const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);

describe("コースを進む3人のコマ", () => {
  it.each([
    ["スイム", swimFrames()],
    ["バイク", bikeFrames()],
    ["ラン", runFrames()],
  ] as const)("%s: コマがそろい、座標はどれも数で、箱から大きくはみ出さない", (_, frames) => {
    expect(frames).toHaveLength(FRAMES);
    for (const f of frames) {
      for (const p of [...points(f.far), ...f.near.flatMap(points), f.head]) {
        expect(Number.isFinite(p[0]) && Number.isFinite(p[1])).toBe(true);
        expect(p[0]).toBeGreaterThan(-2);
        expect(p[0]).toBeLessThan(50);
        expect(p[1]).toBeLessThan(GROUND + 8);
      }
    }
  });

  // ランの手前の線は、腰・肩・腰・膝・足首・つま先の順
  const run = runFrames().map((f) => points(f.near[0]));

  it("ラン: 地面に着いた足は、体が進んでも地面の上で止まっている", () => {
    const step = RUN_STRIDE / FRAMES;
    const planted = run
      .map((p, i) => ({ i, toe: p[5] }))
      .filter(({ toe }) => toe[1] > GROUND - 1.4)
      .map(({ i, toe }) => toe[0] + i * step);
    expect(planted.length).toBeGreaterThanOrEqual(4);
    for (const x of planted) expect(x).toBeCloseTo(planted[0], 0);
  });

  it("ラン: 膝の曲がりは、走る人の一般的な幅に収まる（伸びきらず、逆に曲がらない）", () => {
    const knees = run.map((p) => angle(p[2], p[3]) - angle(p[3], p[4]));
    expect(Math.min(...knees)).toBeGreaterThan(8);
    expect(Math.max(...knees)).toBeLessThan(130);
  });

  it("バイク: 足はペダルに届き、膝は下で伸びきらず、上で曲がりすぎない", () => {
    const knees = bikeFrames().map((f) => {
      const [hip, knee, ankle] = points(f.near[0]);
      expect(dist(hip, ankle)).toBeLessThan(9.8 + 9.6 - 0.2);
      return angle(hip, knee) - angle(knee, ankle);
    });
    expect(Math.min(...knees)).toBeGreaterThan(20);
    expect(Math.max(...knees)).toBeLessThan(115);
  });
});
