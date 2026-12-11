import { expect, test } from "@playwright/test";
import { languages } from "@/lib/languages";
import { pages } from "./pages";

for (const { lang, path, url } of pages) {
  test(`${url} は、ページの言語を宣言する`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  });

  test(`${url} のフッターから、同じページのほかの言語の版へ行ける`, async ({ page }) => {
    await page.goto(url);
    for (const other of languages.filter((l) => l !== lang)) {
      const link = page.locator(`footer a[hreflang="${other}"]`);
      await expect(link).toHaveAttribute("href", `/${other}${path}`);
      await expect(link).toHaveAttribute("lang", other);
    }
  });

  test(`${url} のヘッダーから、ロゴでトップへ、ナビで3つのページへ行け、開いているページが分かる`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator("header a.logo")).toHaveAttribute("href", `/${lang}`);
    const nav = page.locator("header nav a");
    const hrefs = await nav.evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual([`/${lang}/cases`, `/${lang}/about`, `/${lang}/contact`]);

    const section = path === "" ? `/${lang}` : `/${lang}/${path.split("/")[1]}`;
    const current = page.locator('header a[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute("href", section);
  });
}
