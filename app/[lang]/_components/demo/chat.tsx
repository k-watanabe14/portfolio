"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import { Stage, type Script } from "./stage";
import styles from "./chat.module.css";

type Part = string | number;
type Source = { file: string; where: string; quote: string; mark: string };
type Qa = { q: string; a: Part[]; sources: Source[] };

const text = byLanguage(
  {
    caption: "画面と回答はイメージです",
    address: "社内チャットボット",
    app: "社内チャットボット",
    newChat: "新しいチャット",
    history: ["経費精算の締め日", "在宅勤務の申請", "名刺の発注"],
    hello: "社内の規程やマニュアルから探して答えます",
    placeholder: "質問を入力",
    send: "送信",
    searching: "Azure AI Search で社内文書を検索",
    writing: "Azure OpenAI で回答を作成",
    found: (n: number) => `${n}件の文書`,
    sources: "出典",
    qa: [
      {
        q: "出張の日当はいくらですか？",
        a: ["国内出張の日当は、1日につき○○円です。", 1, "宿泊を伴う場合は、宿泊料が1泊につき○○円、別に支給されます。", 2],
        sources: [
          {
            file: "旅費規程.pdf",
            where: "第12条・4ページ",
            quote: "第12条（日当）国内出張の日当は、1日につき○○円とする。",
            mark: "1日につき○○円",
          },
          {
            file: "旅費規程.pdf",
            where: "第13条・4ページ",
            quote: "第13条（宿泊料）宿泊を伴う出張には、1泊につき○○円を支給する。",
            mark: "1泊につき○○円",
          },
          { file: "出張の手引き.pdf", where: "2ページ", quote: "", mark: "" },
        ],
      },
      {
        q: "有給休暇は何日前までに申請しますか？",
        a: ["原則として、取得する日の○日前までに、勤怠システムから申請します。", 1, "急な体調不良のときは、当日に上長へ連絡すれば、あとから申請できます。", 2],
        sources: [
          {
            file: "就業規則.pdf",
            where: "第○条・12ページ",
            quote: "年次有給休暇を取得するときは、原則として○日前までに申請しなければならない。",
            mark: "○日前までに申請",
          },
          {
            file: "勤怠システムの使い方.pdf",
            where: "3ページ",
            quote: "急な休みは、当日に上長へ連絡し、事後に申請してください。",
            mark: "事後に申請",
          },
          { file: "休暇の手引き.pdf", where: "1ページ", quote: "", mark: "" },
        ],
      },
      {
        q: "PC を社外に持ち出すときの手続きは？",
        a: ["持ち出す前に持出し申請を出し、上長の承認を得ます。", 1, "持ち出し中は、のぞき見防止のフィルターを付けて使います。", 2],
        sources: [
          {
            file: "情報セキュリティ規程.pdf",
            where: "第○条・8ページ",
            quote: "情報機器を社外に持ち出すときは、持出し申請を行い、上長の承認を得ること。",
            mark: "上長の承認を得る",
          },
          {
            file: "PC 利用ガイド.pdf",
            where: "5ページ",
            quote: "社外では、のぞき見防止フィルターを装着して利用する。",
            mark: "のぞき見防止フィルター",
          },
          { file: "持出し申請の手順.pdf", where: "1ページ", quote: "", mark: "" },
        ],
      },
    ] as Qa[],
  },
  {
    en: {
      caption: "Screens and answers are illustrative",
      address: "Internal chatbot",
      app: "Internal chatbot",
      newChat: "New chat",
      history: ["Expense report deadline", "Remote work request", "Ordering business cards"],
      hello: "Answers from company rules and manuals",
      placeholder: "Ask a question",
      send: "Send",
      searching: "Searching company documents with Azure AI Search",
      writing: "Writing the answer with Azure OpenAI",
      found: (n: number) => `${n} documents`,
      sources: "Sources",
      qa: [
        {
          q: "What is the daily allowance for business trips?",
          a: [
            "For domestic trips, the daily allowance is ○○ yen per day.",
            1,
            " Overnight trips also get a separate lodging allowance of ○○ yen per night.",
            2,
          ],
          sources: [
            {
              file: "Travel rules.pdf",
              where: "Art. 12, p. 4",
              quote: "Article 12 (Daily allowance) The daily allowance for domestic trips is ○○ yen per day.",
              mark: "○○ yen per day",
            },
            {
              file: "Travel rules.pdf",
              where: "Art. 13, p. 4",
              quote: "Article 13 (Lodging) Trips with an overnight stay receive ○○ yen per night.",
              mark: "○○ yen per night",
            },
            { file: "Travel guide.pdf", where: "p. 2", quote: "", mark: "" },
          ],
        },
        {
          q: "How far ahead do I request paid leave?",
          a: [
            "As a rule, request it in the attendance system ○ days before the day off.",
            1,
            " If you suddenly fall ill, tell your manager that day and request it afterwards.",
            2,
          ],
          sources: [
            {
              file: "Work rules.pdf",
              where: "Art. ○, p. 12",
              quote: "Paid leave must, as a rule, be requested ○ days in advance.",
              mark: "○ days in advance",
            },
            {
              file: "Attendance system guide.pdf",
              where: "p. 3",
              quote: "For sudden leave, contact your manager that day and request it afterwards.",
              mark: "request it afterwards",
            },
            { file: "Leave guide.pdf", where: "p. 1", quote: "", mark: "" },
          ],
        },
        {
          q: "How do I take a PC outside the office?",
          a: [
            "Before taking it out, file a request and get your manager's approval.",
            1,
            " While outside, use it with a privacy filter attached.",
            2,
          ],
          sources: [
            {
              file: "Security rules.pdf",
              where: "Art. ○, p. 8",
              quote: "Before taking devices outside, file a request and obtain your manager's approval.",
              mark: "obtain your manager's approval",
            },
            {
              file: "PC guide.pdf",
              where: "p. 5",
              quote: "Outside the office, use a privacy filter.",
              mark: "privacy filter",
            },
            { file: "Request steps.pdf", where: "p. 1", quote: "", mark: "" },
          ],
        },
      ] as Qa[],
    },
  },
);

type Turn = { qa: number; phase: "search" | "write" | "done"; found: number; shown: number };

const length = (parts: Part[]) => parts.reduce<number>((n, p) => n + (typeof p === "string" ? p.length : 0), 0);

function Answer({
  qa,
  shown,
  open,
  onCite,
  idx,
}: {
  qa: Qa;
  shown: number;
  open: number | null;
  onCite: (n: number) => void;
  idx: number;
}) {
  let left = shown;
  const out: ReactNode[] = [];
  for (const [i, p] of qa.a.entries()) {
    if (typeof p === "string") {
      if (left <= 0) break;
      out.push(<span key={i}>{p.slice(0, left)}</span>);
      left -= p.length;
    } else if (left >= 0) {
      out.push(
        <button
          key={i}
          type="button"
          className={cx(styles.cite, open === p && styles.citeOn)}
          onClick={() => onCite(p)}
          aria-expanded={open === p}
          data-demo={`cite-${idx}-${p}`}
        >
          {p}
        </button>,
      );
    }
  }
  return <>{out}</>;
}

export function ChatDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [cite, setCite] = useState<{ turn: number; n: number } | null>(null);
  const timers = useRef<number[]>([]);
  const log = useRef<HTMLDivElement>(null);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [turns, cite]);

  const busy = turns.some((x) => x.phase !== "done");

  const ask = useCallback(
    (qa: number) => {
      const index = turns.length;
      const patch = (p: Partial<Turn>) => setTurns((ts) => ts.map((x, i) => (i === index ? { ...x, ...p } : x)));
      setInput("");
      setCite(null);
      setTurns((ts) => [...ts, { qa, phase: "search", found: 0, shown: 0 }]);
      [1, 2, 3].forEach((n) => later(350 + n * 260, () => patch({ found: n })));
      later(1600, () => patch({ phase: "write" }));
      const total = length(t.qa[qa].a);
      const step = lang === "ja" ? 2 : 4;
      for (let n = step, k = 0; n < total + step; n += step, k++) {
        later(1750 + k * 42, () => patch({ shown: Math.min(n, total) }));
      }
      later(1750 + Math.ceil(total / step) * 42 + 250, () => patch({ phase: "done" }));
    },
    [lang, later, t, turns.length],
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const match = t.qa.findIndex((x) => x.q === input);
    if (!busy && match >= 0) ask(match);
  };

  const reset = useCallback(() => {
    clear();
    setTurns([]);
    setInput("");
    setCite(null);
  }, [clear]);

  const script = useCallback(
    async (s: Script) => {
      await s.wait(500);
      await s.tap("input");
      await s.type(t.qa[0].q, setInput, lang === "ja" ? 70 : 34);
      await s.wait(250);
      await s.tap("send");
      await s.wait(4600);
      await s.tap("cite-0-1");
      await s.wait(2400);
      await s.tap("follow-1");
      await s.wait(4400);
      await s.tap("cite-1-1");
      await s.wait(2200);
    },
    [lang, t],
  );

  const used = new Set(turns.map((x) => x.qa));
  const follow = t.qa.map((qa, i) => ({ qa, i })).filter(({ i }) => !used.has(i));

  return (
    <Stage lang={lang} caption={t.caption} script={script} reset={reset}>
      <Browser address={t.address} className={styles.window}>
        <div className={styles.app}>
          <aside className={styles.side}>
            <span className={styles.brand}>
              <span className={styles.logo}>
                <Glyph name="sparkle" />
              </span>
              {t.app}
            </span>
            <span className={styles.newChat}>
              <Glyph name="plus" />
              {t.newChat}
            </span>
            <ul className={styles.history}>
              {turns.length ? <li className={styles.historyOn}>{t.qa[turns[0].qa].q}</li> : null}
              {t.history.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </aside>
          <div className={styles.main}>
            <div ref={log} className={styles.log}>
              {turns.length === 0 ? (
                <div className={styles.empty}>
                  <span className={styles.bigLogo}>
                    <Glyph name="sparkle" />
                  </span>
                  <span className={styles.hello}>{t.hello}</span>
                  <span className={styles.suggest}>
                    {t.qa.map((qa, i) => (
                      <button key={qa.q} type="button" onClick={() => ask(i)} data-demo={`suggest-${i}`}>
                        {qa.q}
                      </button>
                    ))}
                  </span>
                </div>
              ) : (
                turns.map((turn, ti) => {
                  const qa = t.qa[turn.qa];
                  const last = ti === turns.length - 1;
                  return (
                    <div key={ti} className={styles.turn}>
                      <span className={styles.me}>{qa.q}</span>
                      <div className={styles.bot}>
                        <span className={styles.avatar}>
                          <Glyph name="sparkle" />
                        </span>
                        <div className={styles.botBody}>
                          {turn.phase !== "done" ? (
                            <span className={styles.status}>
                              <span className={styles.spinner} />
                              {turn.phase === "search" ? t.searching : t.writing}
                            </span>
                          ) : null}
                          {turn.phase === "search" || turn.shown === 0 ? (
                            <span className={styles.docs}>
                              {qa.sources.slice(0, turn.found).map((src, i) => (
                                <span
                                  key={src.file + src.where}
                                  className={styles.doc}
                                  style={{ "--hit": `${[94, 88, 61][i]}%` } as CSSProperties}
                                >
                                  <Glyph name="doc" />
                                  <b>{src.file}</b>
                                  <i />
                                </span>
                              ))}
                            </span>
                          ) : (
                            <div className={styles.answer}>
                              <Answer
                                qa={qa}
                                shown={turn.shown}
                                idx={ti}
                                open={cite?.turn === ti ? cite.n : null}
                                onCite={(n) => setCite((c) => (c?.turn === ti && c.n === n ? null : { turn: ti, n }))}
                              />
                              {turn.phase === "write" ? <span className={styles.caret} /> : null}
                            </div>
                          )}
                          {turn.phase === "done" ? (
                            <span className={styles.refs}>
                              <span className={styles.refsLabel}>{t.sources}</span>
                              {qa.sources.slice(0, 2).map((src, i) => {
                                const on = cite?.turn === ti && cite.n === i + 1;
                                const [before, after] = src.quote.split(src.mark);
                                return (
                                  <span key={src.file + src.where} className={cx(styles.ref, on && styles.refOn)}>
                                    <span className={styles.refHead}>
                                      <i>{i + 1}</i>
                                      <Glyph name="doc" />
                                      {src.file}
                                      <small>{src.where}</small>
                                    </span>
                                    {on ? (
                                      <span className={styles.quote}>
                                        {before}
                                        <mark>{src.mark}</mark>
                                        {after}
                                      </span>
                                    ) : null}
                                  </span>
                                );
                              })}
                            </span>
                          ) : null}
                          {turn.phase === "done" && last && follow.length ? (
                            <span className={styles.follow}>
                              {follow.slice(0, 2).map(({ qa: f, i }) => (
                                <button key={f.q} type="button" onClick={() => ask(i)} data-demo={`follow-${i}`}>
                                  <Glyph name="next" />
                                  {f.q}
                                </button>
                              ))}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <form className={styles.compose} onSubmit={submit}>
              <input value={input} readOnly placeholder={t.placeholder} aria-label={t.placeholder} data-demo="input" />
              <button type="submit" className={styles.send} disabled={busy || !input} aria-label={t.send} data-demo="send">
                <Glyph name="send" stroke={2.2} />
              </button>
            </form>
          </div>
        </div>
      </Browser>
    </Stage>
  );
}
