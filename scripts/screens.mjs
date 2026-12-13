// 画面を、全言語・スマホの幅と PC の幅で撮る（.claude/skills/screens/SKILL.md が使う）。
// 型・lint・ビルドは画面を開かないので、見た目と言語ごとの並びは、撮って見るまで分からない。
//
//   npm run screens -- <開発サーバーの URL> [ページの道 ...]
//   例: npm run screens -- http://localhost:3200          各言語のトップ
//       npm run screens -- http://localhost:3200 /works   各言語の /works
//
// 撮った画像は .screens/ に置く（git に入れない）。撮るたびに前のものは消す。
// **言語の一覧は lib/languages.ts だけが持つ**。足せば、撮る言語も増える。
// 開けなかったページ（400 以上）と、ブラウザの中で起きたエラーがあれば、撮ったうえで落とす
import { mkdirSync, rmSync } from "node:fs";
import { chromium } from "@playwright/test";
import { languages } from "../lib/languages.ts";

const [base, ...paths] = process.argv.slice(2);
if (!base) {
  console.error("使い方: npm run screens -- <開発サーバーの URL> [ページの道 ...]");
  process.exit(1);
}

const widths = [
  { name: "phone", width: 390, height: 844 },
  { name: "desktop", width: 1280, height: 800 },
];
const out = ".screens";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const browser = await chromium.launch().catch((e) => {
  console.error(`ブラウザを起動できません。npx playwright install chromium を流す\n${e.message}`);
  process.exit(1);
});
const problems = [];
for (const lang of languages) {
  for (const path of paths.length > 0 ? paths : [""]) {
    for (const { name, width, height } of widths) {
      const label = `/${lang}${path}（${name}）`;
      const page = await browser.newPage({ viewport: { width, height } });
      page.on("pageerror", (e) => problems.push(`${label}: ${e.message}`));
      page.on("console", (m) => m.type() === "error" && problems.push(`${label}: ${m.text()}`));

      // 開発サーバーは HMR の接続を張り続けるので、networkidle は待たない。読み込みと文字の準備を待つ
      const res = await page.goto(`${base.replace(/\/$/, "")}/${lang}${path}`, { waitUntil: "load" });
      if (!res || res.status() >= 400) problems.push(`${label}: ${res?.status() ?? "応答なし"}`);
      await page.evaluate(() => document.fonts.ready);

      const file = `${out}/${lang}${path.replaceAll("/", "_")}-${name}.png`;
      await page.screenshot({ path: file, fullPage: true, caret: "initial" });
      console.log(file);
      await page.close();
    }
  }
}
await browser.close();

if (problems.length > 0) {
  console.error("画面で問題が起きています。");
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
