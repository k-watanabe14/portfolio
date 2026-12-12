import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { describe, expect, test } from "vitest";

const sources = readdirSync("app", { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".tsx"))
  .map((f) => join("app", f));

const modules = readdirSync("app", { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".module.css"))
  .map((f) => join("app", f));

function classesOf(file: string) {
  // url() の中のファイル名（world-dots.svg など）は、クラスと読まない
  const css = readFileSync(file, "utf8")
    .replace(/:global\([^)]*\)/g, "")
    .replace(/url\([^)]*\)/g, "");
  return new Set([...css.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]));
}

const used = new Map(modules.map((m) => [m, new Set<string>()]));

for (const source of sources) {
  const text = readFileSync(source, "utf8");
  for (const [, name, path] of text.matchAll(/^import (\w+) from "(.+\.module\.css)";$/gm)) {
    const file = normalize(join(dirname(source), path));
    for (const [, cls] of text.matchAll(new RegExp(`\\b${name}\\.(\\w+)`, "g"))) used.get(file)?.add(cls);
  }
}

describe("CSS Modules", () => {
  test.each(modules)("%s のクラスは、どれも TSX から使われ、TSX が使うクラスはどれもある", (file) => {
    const defined = classesOf(file);
    const referenced = used.get(file) ?? new Set();
    expect([...referenced].filter((c) => !defined.has(c))).toEqual([]);
    expect([...defined].filter((c) => !referenced.has(c))).toEqual([]);
  });
});
