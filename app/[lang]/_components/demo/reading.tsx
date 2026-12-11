"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import { Stage, type Script } from "./stage";
import {
  checks,
  docs,
  fields,
  money,
  parseField,
  read as readDoc,
  reconcile,
  type CheckKey,
  type Doc,
  type Field,
  type Source,
  type Values,
} from "./reading-calc";
import styles from "./reading.module.css";

const text = byLanguage(
  {
    caption: "帳票と値はイメージです",
    address: "帳票の取り込み",
    app: "帳票の取り込み",
    steps: ["OCR", "生成 AI", "突合"],
    kinds: ["請求書", "納品書", "請求書"],
    fieldsTitle: "読み取った項目",
    labels: { issuer: "取引先", date: "日付", total: "合計金額", due: "支払期限" } as Record<Field, string>,
    checksTitle: "検算",
    checks: { lines: "明細の和", tax: "消費税 10%", total: "小計＋消費税", term: "支払いまで" } as Record<
      CheckKey,
      string
    >,
    days: (n: number) => `${n}日`,
    review: "要確認",
    edited: "手入力",
    read: "読み取る",
    save: "登録",
    saved: "登録しました",
    unit: { before: "", after: "円" },
  },
  {
    en: {
      caption: "Forms and values are illustrative",
      address: "Document intake",
      app: "Document intake",
      steps: ["OCR", "Generative AI", "Reconcile"],
      kinds: ["Invoice", "Delivery note", "Invoice"],
      fieldsTitle: "Extracted fields",
      labels: { issuer: "Vendor", date: "Date", total: "Total", due: "Due date" } as Record<Field, string>,
      checksTitle: "Checks",
      checks: { lines: "Sum of lines", tax: "Tax 10%", total: "Subtotal + tax", term: "Days to due" } as Record<
        CheckKey,
        string
      >,
      days: (n: number) => `${n} days`,
      review: "Review",
      edited: "Edited",
      read: "Read",
      save: "Save",
      saved: "Saved",
      unit: { before: "¥", after: "" },
    },
  },
);

const readings = docs.map(readDoc);
const merges = readings.map(reconcile);
const sources = ["ocr", "ai"] as const;
const order: Field[] = ["issuer", "date", "due", "total"];
const wide: Field[] = ["issuer", "total"];

const tone: Record<Field, string> = {
  issuer: styles.issuer,
  date: styles.date,
  total: styles.total,
  due: styles.due,
};

type Phase = "idle" | "ocr" | "ai" | "merge" | "done";
type Chip = { key: Field; text: string; from: { x: number; y: number }; to: { x: number; y: number }; go: boolean };
type Choice = Partial<Record<Field, { pick?: Source; edit?: string }>>;

function Mark({ kind }: { kind: "cross" | "bang" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={kind === "cross" ? "M7 7l10 10M17 7L7 17" : "M12 6.5v7M12 17.5v.01"} />
    </svg>
  );
}

function Paper({
  doc,
  mini,
  phase,
  hot,
  onHot,
  labels,
}: {
  doc: Doc;
  mini?: boolean;
  phase?: Phase;
  hot?: string[];
  onHot?: (ids: string[]) => void;
  labels?: Record<Field, string>;
}) {
  const ocr = phase && phase !== "idle";
  const ai = phase === "ai" || phase === "merge" || phase === "done";
  return (
    <div className={cx(styles.paper, mini && styles.mini)} aria-hidden={mini || undefined}>
      {doc.rules.map(([x, y, w]) => (
        <span key={`${x}-${y}`} className={styles.rule} style={{ left: `${x}cqi`, top: `${y}cqi`, width: `${w}cqi` }} />
      ))}
      {doc.stamp ? (
        <span
          className={styles.stamp}
          style={{ left: `${doc.stamp.x}cqi`, top: `${doc.stamp.y}cqi` }}
          aria-hidden="true"
        >
          見本
          <br />
          之印
        </span>
      ) : null}
      {doc.items.map((it) => {
        const style = {
          left: `${it.x}cqi`,
          top: `${it.y}cqi`,
          width: `${it.w}cqi`,
          "--s": `${it.s ?? 2}cqi`,
          "--d": `${(it.y / 120) * 1.05}s`,
        } as CSSProperties;
        const lit = !mini && hot?.includes(it.id);
        return (
          <span
            key={it.id}
            className={cx(
              styles.item,
              it.b && styles.bold,
              it.a === "r" && styles.right,
              it.a === "c" && styles.center,
              it.u && styles.under,
              it.tg === "l" && styles.tagL,
              it.tg === "r" && styles.tagR,
              !mini && ocr && styles.seen,
              !mini && ai && it.f && styles.found,
              lit && (it.f ? styles.hot : styles.pin),
              it.f && tone[it.f],
            )}
            style={style}
          >
            <span
              className={styles.word}
              data-box={!mini && it.f ? it.f : undefined}
              onMouseEnter={it.f && onHot ? () => onHot([it.id]) : undefined}
              onMouseLeave={it.f && onHot ? () => onHot([]) : undefined}
            >
              {it.text}
              {!mini && ai && it.f && labels ? <i className={styles.tag}>{labels[it.f]}</i> : null}
            </span>
          </span>
        );
      })}
      {!mini && phase === "ocr" ? <span className={styles.scan} /> : null}
    </div>
  );
}

export function ReadingDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const id = useId();
  const [doc, setDoc] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [landed, setLanded] = useState<Field[]>([]);
  const [choice, setChoice] = useState<Choice>({});
  const [chips, setChips] = useState<Chip[]>([]);
  const [hot, setHot] = useState<string[]>([]);
  const [savedDocs, setSavedDocs] = useState<number[]>([]);
  const [toast, setToast] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach((n) => clearTimeout(n));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const r = readings[doc];
  const m = merges[doc];
  const done = phase === "done";

  const textOf = (f: Field) => {
    const c = choice[f];
    if (c?.edit !== undefined) return c.edit;
    const src = c?.pick ?? m[f].auto;
    if (!src) return "";
    return m[f][src].value ?? m[f][src].raw;
  };
  const valueOf = (f: Field) => {
    const c = choice[f];
    if (c?.edit !== undefined) return parseField(f, c.edit).value;
    const src = c?.pick ?? m[f].auto;
    return src ? m[f][src].value : null;
  };
  const chosenOf = (f: Field): Source | null => {
    const c = choice[f];
    if (c?.edit === undefined) return c?.pick ?? m[f].auto;
    const v = parseField(f, c.edit).value;
    return sources.find((s) => v !== null && m[f][s].value === v) ?? null;
  };

  const values = Object.fromEntries(fields.map((f) => [f, valueOf(f)])) as Values;
  const results = checks(r, values);
  const failing = new Set(results.filter((c) => c.ok === false).flatMap((c) => c.fields));
  const review = (f: Field) => landed.includes(f) && (values[f] === null || failing.has(f));
  const canSave = done && fields.every((f) => landed.includes(f) && !review(f));

  const fly = useCallback(
    (d: number, key: Field) => {
      const merged = merges[d][key];
      const land = () => setLanded((l) => (l.includes(key) ? l : [...l, key]));
      const box = root.current?.querySelector<HTMLElement>(`[data-box="${key}"]`);
      const slot = root.current?.querySelector<HTMLElement>(`[data-field="${key}"]`);
      const rect = root.current?.getBoundingClientRect();
      if (!merged.auto || !box || !slot || !rect) {
        later(merged.auto ? 0 : 420, land);
        return;
      }
      const a = box.getBoundingClientRect();
      const b = slot.getBoundingClientRect();
      const picked = merged[merged.auto];
      const chip: Chip = {
        key,
        text: picked.value ?? picked.raw,
        from: { x: a.left - rect.left, y: a.top - rect.top },
        to: { x: b.left - rect.left + 10, y: b.top - rect.top + (b.height - a.height) / 2 },
        go: false,
      };
      setChips((c) => [...c.filter((x) => x.key !== key), chip]);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setChips((c) => c.map((x) => (x.key === key ? { ...x, go: true } : x)))),
      );
      later(560, () => {
        setChips((c) => c.filter((x) => x.key !== key));
        land();
      });
    },
    [later],
  );

  const read = useCallback(
    (d: number) => {
      clear();
      setDoc(d);
      setLanded([]);
      setChoice({});
      setChips([]);
      setHot([]);
      setPhase("ocr");
      later(1350, () => setPhase("ai"));
      later(2350, () => setPhase("merge"));
      order.forEach((key, i) => later(2500 + i * 360, () => fly(d, key)));
      later(2500 + order.length * 360 + 450, () => setPhase("done"));
    },
    [clear, fly, later],
  );

  const save = () => {
    setSavedDocs((s) => (s.includes(doc) ? s : [...s, doc]));
    setToast((n) => n + 1);
    later(1600, () => setToast(0));
  };

  const reset = useCallback(() => {
    clear();
    setDoc(0);
    setPhase("idle");
    setLanded([]);
    setChoice({});
    setChips([]);
    setHot([]);
    setSavedDocs([]);
    setToast(0);
  }, [clear]);

  const script = useCallback(async (s: Script) => {
    await s.wait(500);
    await s.tap("read");
    await s.wait(4500);
    await s.point("check-total");
    setHot(checks(readings[0], { issuer: null, date: null, total: null, due: null })[2].tokens);
    await s.wait(1500);
    setHot([]);
    await s.tap("save");
    await s.wait(1100);
    await s.tap("doc-1");
    await s.wait(4500);
    await s.point("pick-total-ocr");
    await s.wait(900);
    await s.tap("save");
    await s.wait(1100);
    await s.tap("doc-2");
    await s.wait(4500);
    setHot([readings[2].ai.date.anchor]);
    await s.point("pick-date-ocr");
    await s.wait(500);
    await s.tap("pick-date-ai");
    await s.wait(700);
    setHot([]);
    await s.tap("save");
    await s.wait(900);
  }, []);

  const stepOf = (i: number) => {
    const order: Phase[] = ["ocr", "ai", "merge"];
    const now = done ? 3 : order.indexOf(phase);
    if (now < 0) return undefined;
    return i < now ? styles.stepDone : i === now ? styles.stepNow : undefined;
  };

  const shown = (c: (typeof results)[number]) =>
    c.shown === null ? "—" : c.key === "term" ? t.days(c.shown) : money(c.shown);

  return (
    <Stage lang={lang} caption={t.caption} script={script} reset={reset}>
      <div ref={root} className={styles.wrap}>
        <Browser address={t.address} className={styles.window}>
          <div className={styles.head}>
            <span className={styles.app}>
              <Glyph name="doc" className={styles.appIcon} />
              {t.app}
            </span>
            <ol className={styles.steps}>
              {t.steps.map((label, i) => (
                <li key={label} className={stepOf(i)}>
                  <span className={styles.stepMark}>
                    <Glyph name="check" stroke={3} />
                  </span>
                  {label}
                </li>
              ))}
            </ol>
          </div>
          <div className={styles.body}>
            <div className={styles.rail}>
              {docs.map((d, i) => (
                <button
                  key={i}
                  type="button"
                  className={cx(styles.thumb, doc === i && styles.thumbOn)}
                  onClick={() => read(i)}
                  data-demo={`doc-${i}`}
                >
                  <Paper doc={d} mini />
                  <span>
                    {savedDocs.includes(i) ? <Glyph name="check" stroke={3} className={styles.thumbCheck} /> : null}
                    {t.kinds[i]}
                  </span>
                </button>
              ))}
            </div>
            <div className={styles.viewer}>
              <Paper doc={docs[doc]} phase={phase} hot={hot} onHot={setHot} labels={t.labels} key={`doc-${doc}`} />
              {toast ? (
                <span key={`toast-${toast}`} className={styles.toast} role="status">
                  <Glyph name="check" stroke={2.6} />
                  {t.saved}
                </span>
              ) : null}
            </div>
            <div className={styles.panel}>
              <span className={styles.panelTitle}>{t.fieldsTitle}</span>
              <div className={styles.fields}>
                {order.map((key) => {
                  const here = landed.includes(key);
                  const chosen = chosenOf(key);
                  const flag = review(key);
                  const edited = choice[key]?.edit !== undefined;
                  return [
                    <div
                      key={key}
                      className={cx(
                        styles.field,
                        tone[key],
                        wide.includes(key) && styles.wide,
                        hot.includes(r.ai[key].anchor) && styles.hot,
                        flag && styles.flag,
                      )}
                      onMouseEnter={() => setHot([r.ai[key].anchor])}
                      onMouseLeave={() => setHot([])}
                    >
                      <span className={styles.fieldHead}>
                        <label className={styles.fieldLabel} htmlFor={`${id}-${key}`}>
                          {t.labels[key]}
                        </label>
                        {flag ? (
                          <span className={styles.badgeReview}>{t.review}</span>
                        ) : here && edited ? (
                          <span className={styles.badge}>{t.edited}</span>
                        ) : null}
                      </span>
                      <span className={cx(styles.input, here && styles.filled)} data-field={key}>
                        {key === "total" && t.unit.before && here ? (
                          <span className={styles.unit}>{t.unit.before}</span>
                        ) : null}
                        <input
                          id={`${id}-${key}`}
                          className={cx(styles.entry, here && styles.entryOn)}
                          value={here ? textOf(key) : ""}
                          readOnly={!done}
                          inputMode={key === "total" ? "numeric" : undefined}
                          autoComplete="off"
                          spellCheck={false}
                          aria-invalid={flag || undefined}
                          onChange={(e) => {
                            const v = e.target.value;
                            setChoice((c) => ({ ...c, [key]: { edit: v } }));
                          }}
                        />
                        {key === "total" && t.unit.after && here ? (
                          <span className={styles.unit}>{t.unit.after}</span>
                        ) : null}
                        {here ? (
                          flag ? (
                            <span className={styles.warn}>
                              <Mark kind="bang" />
                            </span>
                          ) : (
                            <Glyph name="check" stroke={2.6} className={styles.ok} />
                          )
                        ) : phase === "idle" ? null : (
                          <span className={styles.skeleton} />
                        )}
                      </span>
                    </div>,
                    m[key].how !== "match" ? (
                      <span
                        key={`${key}-cands`}
                        className={cx(styles.cands, tone[key], !here && styles.candsWait)}
                        role="group"
                        aria-label={t.labels[key]}
                      >
                        {sources.map((src) => {
                          const c = m[key][src];
                          const on = chosen === src;
                          return (
                            <button
                              key={src}
                              type="button"
                              className={cx(styles.cand, on && styles.candOn, !on && chosen !== null && styles.candOut)}
                              aria-pressed={on}
                              disabled={c.value === null}
                              onClick={() => setChoice((x) => ({ ...x, [key]: { pick: src } }))}
                              data-demo={`pick-${key}-${src}`}
                            >
                              <span className={styles.candSrc}>{t.steps[src === "ocr" ? 0 : 1]}</span>
                              <span className={styles.candValue}>{c.value ?? c.raw}</span>
                              {c.value === null ? (
                                <span className={styles.candIcon}>
                                  <Mark kind="cross" />
                                </span>
                              ) : on ? (
                                <Glyph name="check" stroke={3} className={styles.candIcon} />
                              ) : null}
                            </button>
                          );
                        })}
                      </span>
                    ) : null,
                  ];
                })}
              </div>
              <div className={styles.checks}>
                <span className={styles.panelTitle}>{t.checksTitle}</span>
                <ul className={styles.checkList}>
                  {results.map((c, i) => (
                    <li
                      key={c.key}
                      className={cx(
                        styles.check,
                        done && c.ok === true && styles.pass,
                        done && c.ok === false && styles.fail,
                        hot.length === c.tokens.length && c.tokens.every((tk) => hot.includes(tk)) && styles.checkHot,
                      )}
                      style={{ "--i": i } as CSSProperties}
                      onMouseEnter={() => setHot(c.tokens)}
                      onMouseLeave={() => setHot([])}
                      data-demo={`check-${c.key}`}
                    >
                      <span className={styles.checkMark}>
                        {done && c.ok === true ? (
                          <Glyph name="check" stroke={3} />
                        ) : done && c.ok === false ? (
                          <Mark kind="cross" />
                        ) : null}
                      </span>
                      <span className={styles.checkLabel}>{t.checks[c.key]}</span>
                      {done ? (
                        <span className={styles.checkValue}>{shown(c)}</span>
                      ) : phase === "idle" ? null : (
                        <span className={styles.checkSkeleton} />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              {phase === "idle" ? (
                <button type="button" className={styles.primary} onClick={() => read(doc)} data-demo="read">
                  <Glyph name="sparkle" />
                  {t.read}
                </button>
              ) : (
                <button type="button" className={styles.primary} onClick={save} disabled={!canSave} data-demo="save">
                  {t.save}
                </button>
              )}
            </div>
          </div>
        </Browser>
        {chips.map((c) => (
          <span
            key={c.key}
            className={cx(styles.chip, tone[c.key], c.go && styles.go)}
            style={
              {
                left: c.from.x,
                top: c.from.y,
                "--dx": `${c.to.x - c.from.x}px`,
                "--dy": `${c.to.y - c.from.y}px`,
              } as CSSProperties
            }
            aria-hidden="true"
          >
            {c.text}
          </span>
        ))}
      </div>
    </Stage>
  );
}
