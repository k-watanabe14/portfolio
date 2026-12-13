import { expect, test, type Locator } from "@playwright/test";
import { caseStudies, slugs, type Area } from "@/lib/content";

const count = (area?: Area) => caseStudies("ja").filter((c) => !area || c.area === area).length;

test("事例を領域で絞り込むと URL に残り、事例を開いて戻っても絞り込みが残る", async ({ page }) => {
  await page.goto("/ja/cases");
  const cards = page.getByRole("main").getByRole("listitem");
  await expect(cards).toHaveCount(count());

  await page.getByRole("button", { name: /生成 AI/ }).click();
  await expect(page).toHaveURL(/\?area=generative-ai$/);
  await expect(cards).toHaveCount(count("generative-ai"));
  await expect(page.getByRole("status").filter({ hasText: `事例 ${count("generative-ai")}件` })).toBeAttached();

  await cards.first().getByRole("link").click();
  await expect(page).toHaveURL(/\/ja\/cases\/[a-z-]+$/);
  await page.goBack();

  await expect(page.getByRole("button", { name: /生成 AI/ })).toHaveAttribute("aria-pressed", "true");
  await expect(cards).toHaveCount(count("generative-ai"));
});

test("「すべて」に戻すと、URL から絞り込みが消える", async ({ page }) => {
  await page.goto("/ja/cases?area=vision");
  const cards = page.getByRole("main").getByRole("listitem");
  await expect(cards).toHaveCount(count("vision"));
  await page.getByRole("button", { name: /すべて/ }).click();
  await expect(page).toHaveURL(/\/ja\/cases$/);
  await expect(cards).toHaveCount(count());
});

async function wrongBreaks(blocks: Locator) {
  return blocks.evaluateAll((elements) =>
    elements.flatMap((element) => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let text = "";
      let top: number | null = null;
      const wrong: string[] = [];
      while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        const afterBreak = node.previousSibling?.nodeName === "WBR";
        for (let i = 0; i < node.length; i++) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = range.getClientRects()[0];
          if (!rect) continue;
          const atBreak = (i === 0 && afterBreak) || /[・、。）」]$/.test(text);
          if (top !== null && rect.top - top > 4 && !atBreak) wrong.push(`${text}｜${node.data.slice(i)}`);
          top = rect.top;
          text += node.data[i];
        }
      }
      return wrong;
    }),
  );
}

for (const width of [390, 1280]) {
  test(`幅 ${width}px で、日本語の事例の題は文節の区切りでだけ行が変わる`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/ja/cases");
    const titles = page.getByRole("main").getByRole("heading", { level: 2 });
    await expect(titles).toHaveCount(slugs.length);
    expect(await wrongBreaks(titles)).toEqual([]);
  });
}

for (const width of [320, 1280]) {
  test(`幅 ${width}px で、日本語の事例の結果の文は、英字の前後の空白やハイフンでも行が変わらない`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const wrong: string[] = [];
    for (const slug of slugs) {
      await page.goto(`/ja/cases/${slug}`);
      wrong.push(
        ...(await wrongBreaks(
          page
            .locator("main section")
            .filter({ has: page.getByRole("heading", { name: "結果", exact: true }) })
            .locator("p"),
        )),
      );
    }
    expect(wrong).toEqual([]);
  });
}
