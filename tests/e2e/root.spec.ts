import { expect, test } from "@playwright/test";
import { languages } from "@/lib/languages";
import { pages } from "./pages";

const cases: [string, string | undefined, string][] = [
  ["日本語を先に選んでいる", "ja,en;q=0.8", "/ja"],
  ["英語を先に選んでいる", "en-US,en;q=0.9,ja;q=0.5", "/en"],
  ["どの言語にも当たらない", "fr-FR,fr;q=0.9", "/en"],
  ["当たらない言語のあとに日本語がある", "fr,ja;q=0.5", "/ja"],
  ["言語の設定が無い", undefined, "/en"],
];

for (const [name, acceptLanguage, to] of cases) {
  test(`/ を開くと、${name}なら ${to} へ送る`, async ({ request }) => {
    const res = await request.get("/", {
      headers: acceptLanguage ? { "accept-language": acceptLanguage } : {},
      maxRedirects: 0,
    });
    expect([307, 308]).toContain(res.status());
    expect(new URL(res.headers()["location"], "http://x").pathname).toBe(to);
  });
}

for (const { lang, url } of pages) {
  const other = languages.find((l) => l !== lang);
  test(`${url} は、ブラウザの言語が ${other} でも、ほかの言語の版へ飛ばさない`, async ({ request }) => {
    const res = await request.get(url, { headers: { "accept-language": `${other}` }, maxRedirects: 0 });
    expect(res.status()).toBe(200);
  });
}
