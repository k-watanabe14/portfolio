import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { japaneseOgText } from "@/lib/og";

test("日本語の共有画像の文字が、同梱のフォントにすべて入っている", () => {
  const chars = new Set(readFileSync(join(process.cwd(), "assets/og/noto-sans-jp-500.chars.txt"), "utf8"));
  const missing = [...new Set(japaneseOgText())].filter((c) => !chars.has(c));
  expect(missing, "assets/og/README.md の手順でフォントを作り直す").toEqual([]);
});
