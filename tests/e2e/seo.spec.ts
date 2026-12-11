import { expect, test } from "@playwright/test";
import { slugs } from "@/lib/content";
import { languages } from "@/lib/languages";
import { pages } from "./pages";

for (const { url, path } of pages) {
  test(`${url} は、説明・正規の URL・ほかの言語の版・共有の画像を示す`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{20,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://kazumawatanabe.com${url}`);
    for (const lang of languages) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${lang}"]`)).toHaveAttribute(
        "href",
        `https://kazumawatanabe.com/${lang}${path}`,
      );
    }
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image/);
  });
}

test("サイトマップに、全言語の全ページが載っている", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const lang of languages) {
    for (const path of ["", "/cases", "/about", "/contact", ...slugs.map((s) => `/cases/${s}`)]) {
      expect(xml).toContain(`<loc>https://kazumawatanabe.com/${lang}${path}</loc>`);
    }
  }
});

test("robots.txt が、サイトマップの場所を示す", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: https://kazumawatanabe.com/sitemap.xml");
});

test("自己紹介のページは、本人を構造化データで示す", async ({ page }) => {
  await page.goto("/ja/about");
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(data["@type"]).toBe("ProfilePage");
  expect(data.mainEntity.name).toBe("渡部和馬");
});

test("無いページは 404 を返し、両方の言語のトップへ戻れる", async ({ page }) => {
  const response = await page.goto("/ja/cases/nothing");
  expect(response?.status()).toBe(404);
  await expect(page.locator('a[href="/ja"]')).toBeVisible();
  await expect(page.locator('a[href="/en"]')).toBeVisible();
});
