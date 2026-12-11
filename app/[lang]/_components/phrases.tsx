import { loadDefaultJapaneseParser } from "budoux";
import { Fragment } from "react";

const parser = loadDefaultJapaneseParser();
const japanese = /[\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Han}]/u;

export function Phrases({ children }: { children: string }) {
  if (!japanese.test(children)) return children;
  return parser.parse(children).map((phrase, i) => (
    <Fragment key={i}>
      {i > 0 ? <wbr /> : null}
      {phrase}
    </Fragment>
  ));
}
