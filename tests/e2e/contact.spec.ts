import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const valid = {
  company: "株式会社テスト",
  name: "山田太郎",
  email: "taro@example.com",
  message: "AI の導入について相談したいです。",
};

test.beforeEach(async ({ page }) => {
  await page.goto("/ja/contact");
});

test("空のまま送ると、送らずに、必須の欄に誤りを出し、最初の欄へ移る", async ({ page }) => {
  await page.getByRole("button", { name: "送信する" }).click();

  await expect(page.getByLabel("お名前")).toBeFocused();
  for (const label of ["お名前", "メールアドレス", "ご相談の内容"]) {
    await expect(page.getByLabel(label)).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel(label)).toHaveAccessibleDescription(/入力してください/);
  }
  await expect(page.getByLabel("会社名")).not.toHaveAttribute("aria-invalid");

  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test("お名前に誤りが出ても、横に並ぶ会社名の欄は位置も高さも変わらない", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("button", { name: "送信する" }).click();
  await expect(page.getByLabel("お名前")).toHaveAttribute("aria-invalid", "true");

  const company = await page.getByLabel("会社名").boundingBox();
  const name = await page.getByLabel("お名前").boundingBox();
  expect(company?.y).toBe(name?.y);
  expect(company?.height).toBe(name?.height);
});

test("誤りが出ても、ほかの欄と送信のボタンは動かず、誤りは欄のすぐ下に出る", async ({ page }) => {
  const send = page.getByRole("button", { name: "送信する" });
  const at = async () =>
    Promise.all([page.getByLabel("メールアドレス"), page.getByLabel("ご相談の内容"), send].map((l) => l.boundingBox()));
  const before = await at();
  await send.click();
  await expect(page.getByLabel("ご相談の内容")).toHaveAttribute("aria-invalid", "true");
  expect(await at()).toEqual(before);

  const message = await page.getByLabel("ご相談の内容").boundingBox();
  const error = await page.locator("#message-error").boundingBox();
  expect(error!.y - (message!.y + message!.height)).toBeLessThan(16);
});

test("メールアドレスの形が違えば誤りを出し、直せば消す", async ({ page }) => {
  await page.getByLabel("お名前").fill(valid.name);
  await page.getByLabel("メールアドレス").fill("taro@example");
  await page.getByLabel("ご相談の内容").fill(valid.message);
  await page.getByRole("button", { name: "送信する" }).click();

  const email = page.getByLabel("メールアドレス");
  await expect(email).toBeFocused();
  await expect(email).toHaveAccessibleDescription("name@example.com の形で入力してください");

  await email.fill(valid.email);
  await expect(email).not.toHaveAttribute("aria-invalid");
});

test("送れなかったときは、知らせて、入力した値を残す", async ({ page }) => {
  for (const [label, value] of [
    ["会社名", valid.company],
    ["お名前", valid.name],
    ["メールアドレス", valid.email],
    ["ご相談の内容", valid.message],
  ]) {
    await page.getByLabel(label).fill(value);
  }
  await page.getByRole("button", { name: "送信する" }).click();

  await expect(page.getByRole("alert").filter({ hasText: "送信できませんでした" })).toBeVisible();
  await expect(page.getByLabel("会社名")).toHaveValue(valid.company);
  await expect(page.getByLabel("お名前")).toHaveValue(valid.name);
  await expect(page.getByLabel("メールアドレス")).toHaveValue(valid.email);
  await expect(page.getByLabel("ご相談の内容")).toHaveValue(valid.message);
  await expect(page.getByText(`${valid.message.length} / 5,000`)).toBeVisible();
});
