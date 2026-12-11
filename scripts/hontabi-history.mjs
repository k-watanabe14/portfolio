// 本と旅人の repo の履歴から、トップページの「開発の記録」の点に使うデータを作る。
// 取り出すのは、変更ごとの日付（2026年1月1日からの日数）と、変えた行数だけ。変更の文章は読まない。
//
//   node scripts/hontabi-history.mjs ../BookAndTraveler
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const repo = process.argv[2];
if (!repo) {
  console.error("本と旅人の repo の場所を渡す: node scripts/hontabi-history.mjs <path>");
  process.exit(1);
}

const start = Date.UTC(2026, 0, 1) / 1000;
const log = execFileSync("git", ["-C", repo, "log", "--no-merges", "--reverse", "--numstat", "--format=@%ct"], {
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
});

const changes = [];
for (const line of log.split("\n")) {
  if (line.startsWith("@")) {
    changes.push([Math.floor((Number(line.slice(1)) + 9 * 3600 - start) / 86400), 0]);
  } else if (line && changes.length) {
    const [added, deleted] = line.split("\t");
    if (added !== "-") changes.at(-1)[1] += Number(added) + Number(deleted);
  }
}

writeFileSync("lib/content/hontabi-history.json", JSON.stringify(changes.filter(([day]) => day >= 0)) + "\n");
console.log(`${changes.length} 件`);
