import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { breakpoints, content } from "@/lib/breakpoints";
import { colors } from "@/lib/colors";

const files = readdirSync("app", { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".css"))
  .map((f) => join("app", f));

const radius = /^var\(--radius-(sm|md|lg|full)\)$|^0$/;
const outsideDemos = files.filter((f) => !f.includes(join("_components", "demo")));

describe("CSS", () => {
  test.each(files)("%s は、文字の大きさを px で決めない", (file) => {
    const lines = readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => /^\s*(font-size|--text-[\w-]+)\s*:[^;]*\d(\.\d+)?px/.test(line));
    expect(lines).toEqual([]);
  });

  test.each(outsideDemos)("%s は、角の丸みを --radius-sm・md・lg・full からだけ選ぶ", (file) => {
    const values = [...readFileSync(file, "utf8").matchAll(/border(?:-[a-z]+)*-radius\s*:\s*([^;]+);/g)]
      .flatMap((m) => m[1].trim().split(/\s+(?![^(]*\))/))
      .filter((v) => !radius.test(v));
    expect(values).toEqual([]);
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

const widths: readonly number[] = Object.values(breakpoints);

// トップと図は、ほかの作業で書き直している途中。そちらが直したら外す
const pending = [join("app", "[lang]", "page.module.css"), join("app", "[lang]", "_components", "history.module.css"), join("app", "[lang]", "_components", "figures.module.css")];
const checked = (list: string[]) => list.filter((f) => !pending.includes(f));

describe("CSS の決まり", () => {
  test.each(checked(outsideDemos))("%s は、色を globals.css の変数で書く", (file) => {
    if (file === join("app", "globals.css")) return;
    const lines = readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => !/^\s*(-webkit-)?mask(-image)?\s*:/.test(line))
      .filter((line) => /#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?|oklch)\(/.test(line));
    expect(lines).toEqual([]);
  });

  test.each(checked(files))("%s は、画面の幅の段階を --breakpoint-sm・md・lg からだけ選ぶ", (file) => {
    const wrong = [...readFileSync(file, "utf8").matchAll(/@media[^{]*\((max|min)-width:\s*(\d+)px\)/g)]
      .filter(([, kind, px]) => !widths.includes(Number(px) + (kind === "max" ? 1 : 0)))
      .map(([m]) => m);
    expect(wrong).toEqual([]);
  });

  test.each(checked(outsideDemos))("%s は、!important と .page を前に付けた上書きを使わない", (file) => {
    const lines = readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => /!important|^\s*\.page\s+[.:#\w]/.test(line));
    expect(lines).toEqual([]);
  });
});
