import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pages } from "./pages";

for (const { url } of pages) {
  test(`${url} は、WCAG 2.2 AA の自動で確かめられる項目を満たす`, async ({ page }) => {
    await page.goto(url);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

// WCAG 1.4.4。ブラウザの文字の大きさを 200% にしても、文字が画面や枠の端で切れない。
// 横に送って読む枠（overflow-x: auto）の中は、送れば読めるので見ない。
// 事例の仕組みのデモ（data-case-demo）は、画面の縮図として作り直している途中なので、まだ見ない。
for (const { url } of pages) {
  test(`${url} は、文字を 200% にしても幅 390px で文字が切れない`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url);
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    const cut = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const found: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!node.textContent?.trim() || !parent || parent.closest("[data-case-demo]")) continue;
        let left = 0;
        let right = width;
        let skip = false;
        for (let a: Element | null = parent; a && a !== document.documentElement; a = a.parentElement) {
          const x = getComputedStyle(a).overflowX;
          if (x === "auto" || x === "scroll") {
            skip = true;
            break;
          }
          if (x !== "visible") {
            const box = a.getBoundingClientRect();
            if (box.width <= 1) skip = true;
            left = Math.max(box.left, 0);
            right = Math.min(box.right, width);
            break;
          }
        }
        if (skip) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          if (r.width === 0 || r.right <= left || r.left >= right) continue;
          if (r.left < left - 1 || r.right > right + 1) found.push(node.textContent.trim().slice(0, 40));
        }
      }
      return found;
    });
    expect(cut).toEqual([]);
  });
}
