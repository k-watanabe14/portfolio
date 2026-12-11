import { expect, test } from "@playwright/test";

test("事例を領域で絞り込むと URL に残り、事例を開いて戻っても絞り込みが残る", async ({ page }) => {
  await page.goto("/ja/cases");
  const cards = page.getByRole("main").getByRole("listitem");
  await expect(cards).toHaveCount(10);

  await page.getByRole("button", { name: /生成 AI/ }).click();
  await expect(page).toHaveURL(/\?area=generative-ai$/);
  await expect(cards).toHaveCount(3);
  await expect(page.getByRole("status").filter({ hasText: "事例 3件" })).toBeAttached();

  await cards.first().getByRole("link").click();
  await expect(page).toHaveURL(/\/ja\/cases\/[a-z-]+$/);
  await page.goBack();

  await expect(page.getByRole("button", { name: /生成 AI/ })).toHaveAttribute("aria-pressed", "true");
  await expect(cards).toHaveCount(3);
});

test("「すべて」に戻すと、URL から絞り込みが消える", async ({ page }) => {
  await page.goto("/ja/cases?area=vision");
  const cards = page.getByRole("main").getByRole("listitem");
  await expect(cards).toHaveCount(1);
  await page.getByRole("button", { name: /すべて/ }).click();
  await expect(page).toHaveURL(/\/ja\/cases$/);
  await expect(cards).toHaveCount(10);
});
