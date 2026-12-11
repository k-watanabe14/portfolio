"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import { Stage, type Script } from "./stage";
import styles from "./reading.module.css";

const fields = ["issuer", "date", "total", "due"] as const;
type Field = (typeof fields)[number];

const text = byLanguage(
  {
    caption: "帳票と値はイメージです",
    address: "帳票の取り込み",
    app: "帳票の取り込み",
    steps: ["OCR", "生成 AI", "突合"],
    kinds: ["請求書", "納品書", "請求書"],
    fieldsTitle: "読み取った項目",
    labels: { issuer: "取引先", date: "日付", total: "合計金額", due: "支払期限" } as Record<Field, string>,
    read: "読み取る",
    save: "登録",
    saved: "登録しました",
    yen: (v: string) => `${v} 円`,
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
      read: "Read",
      save: "Save",
      saved: "Saved",
      yen: (v: string) => `¥${v}`,
    },
  },
);

type Item = {
  x: number;
  y: number;
  w: number;
  s?: number;
  b?: boolean;
  a?: "r" | "c";
  u?: boolean;
  f?: Field;
  tg?: "l" | "r";
  text: string;
};
type Doc = { items: Item[]; rules: number[][]; stamp?: { x: number; y: number }; values: Record<Field, string> };

const at = (x: number, y: number, w: number, text: string, o: Partial<Item> = {}): Item => ({ x, y, w, text, ...o });

const docs: Doc[] = [
  {
    items: [
      at(70, 4, 23, "No. 2026-1031", { s: 1.9, a: "r" }),
      at(0, 9, 100, "請　求　書", { s: 5.4, b: true, a: "c" }),
      at(7, 20, 50, "株式会社サンプル商事 御中", { s: 3.1, b: true, u: true }),
      at(60, 20, 33, "請求日 2026/10/31", { s: 2.3, a: "r", f: "date" }),
      at(7, 27.5, 46, "下記のとおりご請求申し上げます。", { s: 2.1 }),
      at(60, 26, 25, "見本工業株式会社", { s: 2.7, b: true, f: "issuer" }),
      at(60, 30.5, 25, "〒000-0000 東京都○○区1-2-3", { s: 1.7 }),
      at(60, 33.5, 25, "TEL 03-0000-0000", { s: 1.7 }),
      at(7, 34, 20, "ご請求金額", { s: 2.2 }),
      at(7, 38, 40, "¥128,700 -", { s: 4.6, b: true, u: true, f: "total", tg: "r" }),
      at(8, 49.5, 40, "品名", { s: 2, b: true }),
      at(54, 49.5, 9, "数量", { s: 2, b: true, a: "r" }),
      at(64, 49.5, 13, "単価", { s: 2, b: true, a: "r" }),
      at(78, 49.5, 14, "金額", { s: 2, b: true, a: "r" }),
      at(8, 55.5, 40, "作業費A", { s: 2.1 }),
      at(54, 55.5, 9, "1", { s: 2.1, a: "r" }),
      at(64, 55.5, 13, "90,000", { s: 2.1, a: "r" }),
      at(78, 55.5, 14, "90,000", { s: 2.1, a: "r" }),
      at(8, 61, 40, "作業費B", { s: 2.1 }),
      at(54, 61, 9, "3", { s: 2.1, a: "r" }),
      at(64, 61, 13, "9,000", { s: 2.1, a: "r" }),
      at(78, 61, 14, "27,000", { s: 2.1, a: "r" }),
      at(58, 70, 18, "小計", { s: 2.1 }),
      at(78, 70, 14, "117,000", { s: 2.1, a: "r" }),
      at(58, 74.5, 18, "消費税 10%", { s: 2.1 }),
      at(78, 74.5, 14, "11,700", { s: 2.1, a: "r" }),
      at(58, 79, 18, "合計", { s: 2.3, b: true }),
      at(78, 79, 14, "128,700", { s: 2.3, b: true, a: "r" }),
      at(7, 88, 40, "支払期限 2026/11/30", { s: 2.3, b: true, f: "due" }),
      at(7, 92.5, 60, "振込先 ○○銀行 ○○支店 普通 0000000", { s: 1.9 }),
      at(7, 100, 12, "備考", { s: 1.9, b: true }),
    ],
    rules: [
      [7, 48, 86],
      [7, 53.5, 86],
      [7, 59, 86],
      [7, 64.5, 86],
      [56, 83, 37],
    ],
    stamp: { x: 85, y: 25.5 },
    values: { issuer: "見本工業株式会社", date: "2026-10-31", total: "128,700", due: "2026-11-30" },
  },
  {
    items: [
      at(7, 6, 44, "テスト物産株式会社", { s: 3.4, b: true, f: "issuer" }),
      at(7, 11, 44, "〒000-0000 大阪府○○市1-2", { s: 1.8 }),
      at(7, 14, 44, "TEL 06-0000-0000", { s: 1.8 }),
      at(56, 6, 37, "納 品 書", { s: 5, b: true, a: "r" }),
      at(52, 14, 41, "納品日：2026年11月5日", { s: 2.2, a: "r", f: "date", tg: "l" }),
      at(7, 25, 50, "株式会社サンプル商事 様", { s: 3, b: true, u: true }),
      at(7, 31, 60, "下記のとおり納品いたしました。", { s: 2.1 }),
      at(8, 39.5, 30, "品番・品名", { s: 2, b: true }),
      at(50, 39.5, 10, "数量", { s: 2, b: true, a: "r" }),
      at(62, 39.5, 14, "単価", { s: 2, b: true, a: "r" }),
      at(78, 39.5, 14, "金額", { s: 2, b: true, a: "r" }),
      at(8, 45, 40, "部品 X-100", { s: 2.1 }),
      at(50, 45, 10, "20", { s: 2.1, a: "r" }),
      at(62, 45, 14, "1,500", { s: 2.1, a: "r" }),
      at(78, 45, 14, "30,000", { s: 2.1, a: "r" }),
      at(8, 50, 40, "部品 X-200", { s: 2.1 }),
      at(50, 50, 10, "8", { s: 2.1, a: "r" }),
      at(62, 50, 14, "2,300", { s: 2.1, a: "r" }),
      at(78, 50, 14, "18,400", { s: 2.1, a: "r" }),
      at(8, 55, 40, "梱包材", { s: 2.1 }),
      at(50, 55, 10, "1", { s: 2.1, a: "r" }),
      at(62, 55, 14, "1,000", { s: 2.1, a: "r" }),
      at(78, 55, 14, "1,000", { s: 2.1, a: "r" }),
      at(56, 63, 20, "小計", { s: 2.1 }),
      at(78, 63, 14, "49,400", { s: 2.1, a: "r" }),
      at(56, 67, 20, "消費税", { s: 2.1 }),
      at(78, 67, 14, "4,940", { s: 2.1, a: "r" }),
      at(48, 72.5, 45, "合計（税込） 54,340円", { s: 3.2, b: true, a: "r", f: "total", tg: "l" }),
      at(7, 84, 50, "お支払期日：2026年11月30日", { s: 2.2, f: "due" }),
      at(7, 88.5, 60, "※ 検収後、請求書を別途お送りします。", { s: 1.9 }),
    ],
    rules: [
      [7, 38, 86],
      [7, 43.5, 86],
      [7, 48.5, 86],
      [7, 53.5, 86],
      [7, 58.5, 86],
      [48, 71, 45],
    ],
    values: { issuer: "テスト物産株式会社", date: "2026-11-05", total: "54,340", due: "2026-11-30" },
  },
  {
    items: [
      at(7, 7, 40, "御請求書", { s: 4.6, b: true }),
      at(60, 7, 33, "発行日　2026.11.10", { s: 2.1, a: "r", f: "date", tg: "l" }),
      at(60, 11, 33, "お支払期限　2026.12.25", { s: 2.1, a: "r", f: "due", tg: "l" }),
      at(52, 16.5, 41, "ご請求額　¥1,045,000", { s: 3.1, b: true, a: "r", f: "total", tg: "l" }),
      at(7, 16, 40, "株式会社サンプル商事 御中", { s: 2.6, b: true }),
      at(7, 21, 40, "件名：試作機の設計と製作", { s: 2 }),
      at(8, 31.5, 40, "内容", { s: 2, b: true }),
      at(78, 31.5, 14, "金額", { s: 2, b: true, a: "r" }),
      at(8, 37, 50, "設計作業　一式", { s: 2.1 }),
      at(78, 37, 14, "600,000", { s: 2.1, a: "r" }),
      at(8, 42, 50, "試作　2台", { s: 2.1 }),
      at(78, 42, 14, "350,000", { s: 2.1, a: "r" }),
      at(56, 50, 20, "小計", { s: 2.1 }),
      at(78, 50, 14, "950,000", { s: 2.1, a: "r" }),
      at(56, 54, 20, "消費税 10%", { s: 2.1 }),
      at(78, 54, 14, "95,000", { s: 2.1, a: "r" }),
      at(7, 64, 70, "お振込手数料は貴社にてご負担ください。", { s: 1.9 }),
      at(7, 111, 50, "株式会社サンプル製作所", { s: 2.8, b: true, f: "issuer" }),
      at(7, 115.5, 60, "〒000-0000 愛知県○○市3-4-5　TEL 052-000-0000", { s: 1.7 }),
    ],
    rules: [
      [7, 30, 86],
      [7, 35.5, 86],
      [7, 40.5, 86],
      [7, 45.5, 86],
      [7, 109, 86],
    ],
    values: { issuer: "株式会社サンプル製作所", date: "2026-11-10", total: "1,045,000", due: "2026-12-25" },
  },
];

const tone: Record<Field, string> = {
  issuer: styles.issuer,
  date: styles.date,
  total: styles.total,
  due: styles.due,
};

type Phase = "idle" | "ocr" | "ai" | "merge" | "done";
type Chip = { key: Field; text: string; from: { x: number; y: number }; to: { x: number; y: number }; go: boolean };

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
  hot?: Field | null;
  onHot?: (f: Field | null) => void;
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
        <span className={styles.stamp} style={{ left: `${doc.stamp.x}cqi`, top: `${doc.stamp.y}cqi` }}>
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
        return (
          <span
            key={`${it.x}-${it.y}-${it.text}`}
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
              !mini && it.f && hot === it.f && styles.hot,
              it.f && tone[it.f],
            )}
            style={style}
          >
            <span
              className={styles.word}
              data-box={!mini && it.f ? it.f : undefined}
              onMouseEnter={it.f && onHot ? () => onHot(it.f!) : undefined}
              onMouseLeave={it.f && onHot ? () => onHot(null) : undefined}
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
  const [doc, setDoc] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [values, setValues] = useState<Partial<Record<Field, string>>>({});
  const [chips, setChips] = useState<Chip[]>([]);
  const [hot, setHot] = useState<Field | null>(null);
  const [savedDocs, setSavedDocs] = useState<number[]>([]);
  const [toast, setToast] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const fly = useCallback((d: number, key: Field) => {
    const box = root.current?.querySelector<HTMLElement>(`[data-box="${key}"]`);
    const slot = root.current?.querySelector<HTMLElement>(`[data-field="${key}"]`);
    const r = root.current?.getBoundingClientRect();
    if (!box || !slot || !r) {
      setValues((v) => ({ ...v, [key]: docs[d].values[key] }));
      return;
    }
    const a = box.getBoundingClientRect();
    const b = slot.getBoundingClientRect();
    const chip: Chip = {
      key,
      text: box.firstChild?.textContent ?? "",
      from: { x: a.left - r.left, y: a.top - r.top },
      to: { x: b.left - r.left + 10, y: b.top - r.top + (b.height - a.height) / 2 },
      go: false,
    };
    setChips((c) => [...c.filter((x) => x.key !== key), chip]);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setChips((c) => c.map((x) => (x.key === key ? { ...x, go: true } : x)))),
    );
    later(560, () => {
      setChips((c) => c.filter((x) => x.key !== key));
      setValues((v) => ({ ...v, [key]: docs[d].values[key] }));
    });
  }, [later]);

  const read = useCallback(
    (d: number) => {
      clear();
      setDoc(d);
      setValues({});
      setChips([]);
      setPhase("ocr");
      later(1350, () => setPhase("ai"));
      later(2350, () => setPhase("merge"));
      fields.forEach((key, i) => later(2500 + i * 360, () => fly(d, key)));
      later(2500 + fields.length * 360 + 450, () => setPhase("done"));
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
    setValues({});
    setChips([]);
    setHot(null);
    setSavedDocs([]);
    setToast(0);
  }, [clear]);

  const script = useCallback(async (s: Script) => {
    await s.wait(500);
    await s.tap("read");
    await s.wait(4300);
    await s.tap("save");
    await s.wait(1100);
    await s.tap("doc-1");
    await s.wait(4300);
    await s.tap("save");
    await s.wait(1100);
    await s.tap("doc-2");
    await s.wait(4300);
    await s.tap("save");
    await s.wait(900);
  }, []);

  const stepOf = (i: number) => {
    const order: Phase[] = ["ocr", "ai", "merge"];
    const now = phase === "done" ? 3 : order.indexOf(phase);
    if (now < 0) return undefined;
    return i < now ? styles.stepDone : i === now ? styles.stepNow : undefined;
  };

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
              <Paper doc={docs[doc]} phase={phase} hot={hot} onHot={setHot} labels={t.labels} key={doc} />
            </div>
            <div className={styles.panel}>
              <span className={styles.panelTitle}>{t.fieldsTitle}</span>
              <div className={styles.fields}>
                {fields.map((key) => (
                  <div
                    key={key}
                    className={cx(styles.field, tone[key], hot === key && styles.hot)}
                    onMouseEnter={() => setHot(key)}
                    onMouseLeave={() => setHot(null)}
                  >
                    <span className={styles.fieldLabel}>{t.labels[key]}</span>
                    <span className={cx(styles.input, values[key] && styles.filled)} data-field={key}>
                      {values[key] ? (
                        <>
                          <span className={styles.value}>{key === "total" ? t.yen(values[key]) : values[key]}</span>
                          <Glyph name="check" stroke={2.6} className={styles.ok} />
                        </>
                      ) : phase === "idle" ? null : (
                        <span className={styles.skeleton} />
                      )}
                    </span>
                  </div>
                ))}
              </div>
              {phase === "idle" ? (
                <button type="button" className={styles.primary} onClick={() => read(doc)} data-demo="read">
                  <Glyph name="sparkle" />
                  {t.read}
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.primary}
                  onClick={save}
                  disabled={phase !== "done"}
                  data-demo="save"
                >
                  {t.save}
                </button>
              )}
              {toast ? (
                <span key={toast} className={styles.toast} role="status">
                  <Glyph name="check" stroke={2.6} />
                  {t.saved}
                </span>
              ) : null}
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
