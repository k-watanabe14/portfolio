import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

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
