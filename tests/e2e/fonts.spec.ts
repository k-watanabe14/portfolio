import { expect, test } from "@playwright/test";
import { pages } from "./pages";

// 書体は、描画を止める CSS と一緒に読まれる。日本語の Web フォントは1ページで数百KB になるので、
// 日本語は端末の書体に任せ、読み込む書体は英字の分だけにする
const budget = 100 * 1024;

for (const { url } of pages) {
  test(`${url} で読み込む書体は、合わせて 100KB 以下`, async ({ page }) => {
    await page.goto(url, { waitUntil: "networkidle" });
    const bytes = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .filter((e) => /\.(woff2?|ttf|otf)(\?|$)/.test(e.name))
        .reduce((sum, e) => sum + (e as PerformanceResourceTiming).encodedBodySize, 0),
    );
    expect(bytes).toBeLessThanOrEqual(budget);
  });
}
