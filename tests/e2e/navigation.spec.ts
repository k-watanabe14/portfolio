import { expect, test } from "@playwright/test";
import { caseStudy, slugs } from "@/lib/content";
import { languages } from "@/lib/languages";
import { words } from "@/lib/words";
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
    await expect(page.getByRole("banner").getByRole("link", { name: "Kazuma Watanabe" })).toHaveAttribute("href", `/${lang}`);
    const nav = page.locator("header nav a");
    const hrefs = await nav.evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual([`/${lang}/cases`, `/${lang}/about`, `/${lang}/contact`]);

    const section = path === "" ? `/${lang}` : `/${lang}/${path.split("/")[1]}`;
    const current = page.locator('header a[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute("href", section);
  });
}

for (const lang of languages) {
  test(`/${lang}/cases/${slugs[0]} のパンくずリストから、トップと事例の一覧へ戻れ、いまのページが分かる`, async ({ page }) => {
    await page.goto(`/${lang}/cases/${slugs[0]}`);
    const crumb = page.getByRole("navigation", { name: words[lang].breadcrumb });
    const hrefs = await crumb.getByRole("link").evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual([`/${lang}`, `/${lang}/cases`]);
    await expect(crumb.locator('[aria-current="page"]')).toHaveText(caseStudy(lang, slugs[0]).title);
  });
}
