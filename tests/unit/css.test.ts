import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const files = readdirSync("app", { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".css"))
  .map((f) => join("app", f));

describe("CSS", () => {
  test.each(files)("%s は、文字の大きさを px で決めない", (file) => {
    const lines = readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => /^\s*(font-size|--text-[\w-]+)\s*:[^;]*\d(\.\d+)?px/.test(line));
    expect(lines).toEqual([]);
  });
});
