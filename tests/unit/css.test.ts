import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { breakpoints, content } from "@/lib/breakpoints";
import { colors } from "@/lib/colors";

const files = readdirSync("app", { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".css"))
  .map((f) => join("app", f));

const outsideDemos = files.filter((f) => !f.includes(join("_components", "demo")));

// 色・角の丸み・文字の単位・画面の幅の段階・!important は stylelint（stylelint.config.mjs）が見る。
// ここに残すのは、値の大小を比べるものと、JS と CSS で同じ値を持つもの
describe("CSS", () => {
  test.each(outsideDemos)("%s は、文字を 0.875rem（14px）より小さくしない", (file) => {
    const small = [...readFileSync(file, "utf8").matchAll(/font-size\s*:\s*([^;]+);/g)]
      .map((m) => m[1].trim())
      .filter((v) => [...v.matchAll(/(\d*\.?\d+)rem/g)].some((n) => Number(n[1]) < 0.875));
    expect(small).toEqual([]);
  });
});

const globals = readFileSync(join("app", "globals.css"), "utf8");
const token = (name: string) => globals.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();

describe("CSS の値を、JS からも同じ値で使う", () => {
  test("lib/colors.ts の色は、globals.css の変数と同じ", () => {
    expect(colors).toEqual({
      bg: token("--bg"),
      ink: token("--color-ink"),
      secondary: token("--color-secondary"),
      muted: token("--color-muted"),
      accent: token("--color-accent"),
    });
  });

  test("lib/breakpoints.ts の幅は、globals.css の変数と同じ", () => {
    expect(Object.fromEntries(Object.keys(breakpoints).map((k) => [k, token(`--breakpoint-${k}`)]))).toEqual(
      Object.fromEntries(Object.entries(breakpoints).map(([k, v]) => [k, `${v}px`])),
    );
    expect(token("--content")).toBe(`${content}px`);
  });
});
