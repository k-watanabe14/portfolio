import { content } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";

export const domain = "kazumawatanabe.com";

/** 共有の画像に載せる文。ja は assets/og のフォントで描くので、使う文字はそこの一覧にあること */
export function ogLines(lang: Language) {
  const t = content(lang).home;
  return { name: words[lang].name, kicker: t.kicker, message: t.message, romaji: "Kazuma Watanabe", domain };
}

/** 日本語の画像で描く文字の全部 */
export function japaneseOgText() {
  return Object.values(ogLines("ja")).join("");
}
