import { loadDefaultJapaneseParser } from "budoux";
import { Fragment } from "react";

const parser = loadDefaultJapaneseParser();
const japanese = /[\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Han}]/u;
const space = /(?<=\S) (?=\S)/g;
const hyphen = /(?<=\S)-(?=\S)/g;
// 「コンサルティング・PM」のように・でつないだ語は1つの塊になるので、・の後ろでも折れるようにする
const dot = /(?<=・)(?=\S)/;

export function Phrases({ children }: { children: string }) {
  if (!japanese.test(children)) return children;
  return parser.parse(children).map((phrase, i) => (
    <Fragment key={i}>
      {i > 0 ? <wbr /> : null}
      {phrase.split(dot).map((part, j) => (
        <Fragment key={j}>
          {j > 0 ? <wbr /> : null}
          {part.replace(space, "\u00a0").replace(hyphen, "-\u2060")}
        </Fragment>
      ))}
    </Fragment>
  ));
}

export function phrases(text: string) {
  return japanese.test(text) ? parser.parse(text) : text.split(/(?<= )/);
}
