import { expect, test } from "@playwright/test";
import { caseStudy, content, slugs } from "@/lib/content";
import { fallback, languages } from "@/lib/languages";
import { indexed } from "@/lib/metadata";
import { words } from "@/lib/words";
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
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
      "href",
      path === "" ? "https://kazumawatanabe.com" : `https://kazumawatanabe.com/${fallback}${path}`,
    );
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image/);
  });
}

for (const lang of languages) {
  const w = words[lang];
  const titles = [
    ["", `${w.name} | ${content(lang).home.kicker}`],
    ["/profile", `${w.about} | ${w.name}`],
    [`/cases/${slugs[0]}`, `${caseStudy(lang, slugs[0]).title} | ${w.cases} | ${w.name}`],
  ];
  for (const [path, title] of titles) {
    test(`/${lang}${path} の題は「${title}」で、共有のときも同じ題を示す`, async ({ page }) => {
      await page.goto(`/${lang}${path}`);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
    });
  }
}

test("サイトマップに、全言語の全ページが載っている", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const lang of languages) {
    for (const path of ["", "/cases", "/profile", "/contact", ...slugs.map((s) => `/cases/${s}`)]) {
      expect(xml).toContain(`<loc>https://kazumawatanabe.com/${lang}${path}</loc>`);
    }
  }
});

test("サイトマップは、各ページのほかの言語の版も示す", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain('hreflang="x-default" href="https://kazumawatanabe.com/"');
  expect(xml).toContain(`hreflang="x-default" href="https://kazumawatanabe.com/${fallback}/profile"`);
});

test(`検索エンジンに${indexed ? "載せる" : "まだ載せない"}（lib/metadata.ts の indexed）`, async ({
  page,
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  const sitemap = "Sitemap: https://kazumawatanabe.com/sitemap.xml";
  await page.goto("/ja");
  if (indexed) {
    expect(robots).toContain(sitemap);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  } else {
    expect(robots).not.toContain(sitemap);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  }
});

test("プロフィールのページは、本人を構造化データで示す", async ({ page }) => {
  await page.goto("/ja/profile");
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
