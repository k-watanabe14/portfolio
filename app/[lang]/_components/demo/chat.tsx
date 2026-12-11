"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import { search, type Part, type Result } from "./chat-search";
import { Stage, type Script } from "./stage";
import styles from "./chat.module.css";

type Turn = { q: string; r: Result; phase: "search" | "write" | "done"; found: number; shown: number };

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
    searching: "社内文書を検索",
    writing: "回答を作成",
    sources: "出典",
    suggest: [
      "出張の日当はいくらですか？",
      "有給休暇は何日前までに申請しますか？",
      "PC を社外に持ち出すときの手続きは？",
    ],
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
      searching: "Searching company documents",
      writing: "Writing the answer",
      sources: "Sources",
      suggest: [
        "What is the daily allowance for business trips?",
        "How far ahead do I request paid leave?",
        "How do I take a PC outside the office?",
      ],
    },
  },
);

const length = (parts: Part[]) => parts.reduce<number>((n, p) => n + (typeof p === "string" ? p.length : 0), 0);

const timing = (r: Result, lang: Language) => {
  const step = lang === "ja" ? 2 : 4;
  const total = length(r.answer);
  const write = r.docs.length ? 820 + r.docs.length * 260 : 900;
  const ticks = Math.ceil(total / step);
  return { step, total, write, done: write + 150 + ticks * 42 + 250 };
};

function Answer({
  parts,
  shown,
  open,
  onCite,
  idx,
}: {
  parts: Part[];
  shown: number;
  open: number | null;
  onCite: (n: number) => void;
  idx: number;
}) {
  const out: ReactNode[] = [];
  let left = shown;
  for (const [i, p] of parts.entries()) {
    if (typeof p !== "string") continue;
    if (left <= 0) break;
    const seen = p.slice(0, left);
    left -= p.length;
    const n = parts[i + 1];
    if (left < 0 || typeof n !== "number") {
      out.push(<span key={i}>{seen}</span>);
      continue;
    }
    out.push(
      <span key={i}>
        {seen.slice(0, -1)}
        <span className={styles.tail}>
          {seen.slice(-1)}
          <button
            type="button"
            className={cx(styles.cite, open === n && styles.citeOn)}
            onClick={() => onCite(n)}
            aria-expanded={open === n}
            data-demo={`cite-${idx}-${n}`}
          >
            {n}
          </button>
        </span>
      </span>,
    );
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
    (q: string) => {
      const r = search(lang, q);
      const { step, total, write, done } = timing(r, lang);
      const index = turns.length;
      const patch = (p: Partial<Turn>) => setTurns((ts) => ts.map((x, i) => (i === index ? { ...x, ...p } : x)));
      setInput("");
      setCite(null);
      setTurns((ts) => [...ts, { q, r, phase: "search", found: 0, shown: 0 }]);
      r.docs.forEach((_, k) => later(350 + (k + 1) * 260, () => patch({ found: k + 1 })));
      later(write, () => patch({ phase: "write" }));
      for (let n = step, k = 0; n < total + step; n += step, k++) {
        later(write + 150 + k * 42, () => patch({ shown: Math.min(n, total) }));
      }
      later(done, () => patch({ phase: "done" }));
    },
    [lang, later, turns.length],
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!busy && q) ask(q);
  };

  const reset = useCallback(() => {
    clear();
    setTurns([]);
    setInput("");
    setCite(null);
  }, [clear]);

  const script = useCallback(
    async (s: Script) => {
      const [first, second] = t.suggest;
      await s.wait(500);
      await s.tap("input");
      await s.type(first, setInput, lang === "ja" ? 70 : 34);
      await s.wait(250);
      await s.tap("send");
      await s.wait(timing(search(lang, first), lang).done + 900);
      await s.tap("cite-0-1");
      await s.wait(2400);
      await s.tap("follow-1");
      await s.wait(timing(search(lang, second), lang).done + 900);
      await s.tap("cite-1-1");
      await s.wait(2200);
    },
    [lang, t],
  );

  const asked = new Set(turns.map((x) => x.q));
  const follow = t.suggest.map((q, i) => ({ q, i })).filter(({ q }) => !asked.has(q));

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
              {turns.length ? <li className={styles.historyOn}>{turns[0].q}</li> : null}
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
                    {t.suggest.map((q, i) => (
                      <button key={q} type="button" onClick={() => ask(q)} data-demo={`suggest-${i}`}>
                        {q}
                      </button>
                    ))}
                  </span>
                </div>
              ) : (
                turns.map((turn, ti) => {
                  const { r } = turn;
                  const last = ti === turns.length - 1;
                  return (
                    <div key={ti} className={styles.turn}>
                      <span className={styles.me}>{turn.q}</span>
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
                              {r.docs.slice(0, turn.found).map((d) => (
                                <span
                                  key={d.file}
                                  className={styles.doc}
                                  style={{ "--hit": `${d.hit}%` } as CSSProperties}
                                >
                                  <Glyph name="doc" />
                                  <b>{d.file}</b>
                                  <i />
                                </span>
                              ))}
                            </span>
                          ) : (
                            <div className={styles.answer}>
                              <Answer
                                parts={r.answer}
                                shown={turn.shown}
                                idx={ti}
                                open={cite?.turn === ti ? cite.n : null}
                                onCite={(n) => setCite((c) => (c?.turn === ti && c.n === n ? null : { turn: ti, n }))}
                              />
                              {turn.phase === "write" ? <span className={styles.caret} /> : null}
                            </div>
                          )}
                          {turn.phase === "done" && r.cites.length ? (
                            <span className={styles.refs}>
                              <span className={styles.refsLabel}>{t.sources}</span>
                              {r.cites.map((c, i) => {
                                const on = cite?.turn === ti && cite.n === i + 1;
                                return (
                                  <span key={c.file + c.where} className={cx(styles.ref, on && styles.refOn)}>
                                    <span className={styles.refHead}>
                                      <i>{i + 1}</i>
                                      <Glyph name="doc" />
                                      <span className={styles.refName}>
                                        {c.file}
                                        <small>{c.where}</small>
                                      </span>
                                    </span>
                                    {on ? (
                                      <span className={styles.quote}>
                                        <span className={styles.quoteHead}>{c.heading}</span>
                                        {c.body.map((line, k) => (
                                          <Fragment key={k}>
                                            {lang === "ja" ? null : " "}
                                            {k === c.mark ? <mark>{line}</mark> : line}
                                          </Fragment>
                                        ))}
                                      </span>
                                    ) : null}
                                  </span>
                                );
                              })}
                            </span>
                          ) : null}
                          {turn.phase === "done" && last && follow.length ? (
                            <span className={styles.follow}>
                              {follow.slice(0, 2).map(({ q, i }) => (
                                <button key={q} type="button" onClick={() => ask(q)} data-demo={`follow-${i}`}>
                                  <Glyph name="next" />
                                  {q}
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
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.placeholder}
                aria-label={t.placeholder}
                maxLength={80}
                autoComplete="off"
                enterKeyHint="send"
                data-demo="input"
              />
              <button
                type="submit"
                className={styles.send}
                disabled={busy || !input.trim()}
                aria-label={t.send}
                data-demo="send"
              >
                <Glyph name="send" stroke={2.2} />
              </button>
            </form>
          </div>
        </div>
      </Browser>
    </Stage>
  );
}
