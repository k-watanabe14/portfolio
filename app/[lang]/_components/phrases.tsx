import { loadDefaultJapaneseParser } from "budoux";
import { Fragment } from "react";

const parser = loadDefaultJapaneseParser();
const japanese = /[\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Han}]/u;
const space = /(?<=\S) (?=\S)/g;
const hyphen = /(?<=\S)-(?=\S)/g;

export function Phrases({ children }: { children: string }) {
  if (!japanese.test(children)) return children;
  return parser.parse(children).map((phrase, i) => (
    <Fragment key={i}>
      {i > 0 ? <wbr /> : null}
      {phrase.replace(space, "\u00a0").replace(hyphen, "-\u2060")}
    </Fragment>
  ));
}

export function phrases(text: string) {
  return japanese.test(text) ? parser.parse(text) : text.split(/(?<= )/);
}
