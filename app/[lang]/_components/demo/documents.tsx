"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import { Stage, type Script } from "./stage";
import styles from "./documents.module.css";

type Topic = {
  words: string[];
  co: [string, number][];
  docs: string[];
  cross?: Record<string, number>;
};

const text = byLanguage(
  {
    caption: "画面と文書はイメージです",
    address: "文書の分析",
    collection: "問い合わせ",
    count: (n: number) => `${n.toLocaleString("ja")}件`,
    placeholder: "キーワードで検索",
    query: "遅延",
    clearSearch: "検索を消す",
    cluster: "自動で分類",
    clustering: "分類中",
    clustered: "分類済み",
    groups: "まとまり",
    auto: "自動",
    unlabeled: "未分類",
    documents: "文書",
    hits: (q: string, n: number) => `「${q}」 ${n}件`,
    none: "見つかりません",
    all: "すべて",
    cooccur: "共起語",
    samples: "代表の文書",
    map: "文書の地図",
    sep: "・",
    topics: [
      {
        words: ["配送", "遅延", "再配達"],
        co: [["再配達", 0.9], ["天候", 0.7], ["到着予定", 0.6], ["日時指定", 0.5], ["追跡", 0.4], ["連絡", 0.35]],
        docs: [
          "注文した商品の配送が2日遅延しています。再配達の日時を指定できますか。",
          "天候の影響で遅延すると連絡がありましたが、到着予定が分かりません。",
          "追跡の番号で調べると、配送が止まったままになっています。",
        ],
      },
      {
        words: ["請求", "料金", "支払い"],
        co: [["二重", 0.8], ["手数料", 0.7], ["宛名", 0.5], ["領収書", 0.45], ["カード", 0.4], ["期限", 0.35]],
        docs: [
          "先月の請求に、同じ料金が二重に含まれています。",
          "支払いの確認が遅延した場合、手数料はかかりますか。",
          "請求書の宛名を、会社の名前に変えたいです。",
        ],
        cross: { 遅延: 0.09 },
      },
      {
        words: ["解約", "手続き", "書類"],
        co: [["書類", 0.85], ["プラン", 0.6], ["返金", 0.5], ["期限", 0.45], ["本人確認", 0.4], ["郵送", 0.3]],
        docs: [
          "解約の手続きに必要な書類を教えてください。",
          "書類を郵送しましたが、手続きが遅延している理由を知りたいです。",
          "プランの変更と解約の、どちらがよいか相談したいです。",
        ],
        cross: { 遅延: 0.08 },
      },
      {
        words: ["ログイン", "エラー", "画面"],
        co: [["パスワード", 0.8], ["履歴", 0.6], ["アプリ", 0.55], ["白い画面", 0.45], ["再起動", 0.4], ["通知", 0.3]],
        docs: [
          "ログインするとエラーが出て、画面が進みません。",
          "パスワードを変えたあと、注文の履歴の反映が遅延しています。",
          "アプリの画面が白いままで、何も表示されません。",
        ],
        cross: { 遅延: 0.16 },
      },
      {
        words: ["住所", "変更", "登録"],
        co: [["引っ越し", 0.8], ["メール", 0.6], ["次回", 0.5], ["反映", 0.45], ["会員", 0.4], ["電話番号", 0.3]],
        docs: [
          "引っ越したので、登録している住所を変更したいです。",
          "住所の変更は、次回の配送に間に合いますか。",
          "メールアドレスの登録を変更できません。",
        ],
      },
      {
        words: ["梱包", "破損", "交換"],
        co: [["箱", 0.85], ["傷", 0.7], ["返品", 0.5], ["写真", 0.45], ["日数", 0.4], ["中身", 0.35]],
        docs: [
          "届いた商品の箱が破損していました。交換できますか。",
          "梱包が不十分で、中身に傷がありました。",
          "交換の品が届くまでの日数を知りたいです。",
        ],
      },
    ] as Topic[],
  },
  {
    en: {
      caption: "Screens and text are illustrative",
      address: "Text analytics",
      collection: "Inquiries",
      count: (n: number) => `${n.toLocaleString("en")} docs`,
      placeholder: "Search",
      query: "delay",
      clearSearch: "Clear search",
      cluster: "Auto-cluster",
      clustering: "Clustering",
      clustered: "Clustered",
      groups: "Clusters",
      auto: "Auto",
      unlabeled: "Unlabeled",
      documents: "Documents",
      hits: (q: string, n: number) => `“${q}” · ${n}`,
      none: "No matches",
      all: "All",
      cooccur: "Co-occurring words",
      samples: "Representative documents",
      map: "Document map",
      sep: " · ",
      topics: [
        {
          words: ["delivery", "delay", "redelivery"],
          co: [["redelivery", 0.9], ["weather", 0.7], ["ETA", 0.6], ["time slot", 0.5], ["tracking", 0.4], ["notice", 0.35]],
          docs: [
            "My order is two days late because of a delivery delay. Can I choose a redelivery time?",
            "I was told about a weather delay, but there's no estimated arrival.",
            "The tracking page shows the delivery hasn't moved.",
          ],
        },
        {
          words: ["invoice", "fee", "payment"],
          co: [["twice", 0.8], ["charge", 0.7], ["addressee", 0.5], ["receipt", 0.45], ["card", 0.4], ["due date", 0.35]],
          docs: [
            "Last month's invoice includes the same fee twice.",
            "If the payment confirmation is delayed, is there a charge?",
            "I'd like to change the addressee on the invoice to our company.",
          ],
          cross: { delay: 0.09 },
        },
        {
          words: ["cancel", "procedure", "forms"],
          co: [["forms", 0.85], ["plan", 0.6], ["refund", 0.5], ["deadline", 0.45], ["ID check", 0.4], ["mail", 0.3]],
          docs: [
            "Which forms do I need to cancel?",
            "I mailed the forms, but the procedure seems delayed. Why?",
            "Should I change my plan or cancel?",
          ],
          cross: { delay: 0.08 },
        },
        {
          words: ["login", "error", "screen"],
          co: [["password", 0.8], ["history", 0.6], ["app", 0.55], ["blank", 0.45], ["restart", 0.4], ["alert", 0.3]],
          docs: [
            "I get an error when I log in, and the screen won't move on.",
            "After changing my password, my order history is delayed in updating.",
            "The app screen stays blank and shows nothing.",
          ],
          cross: { delay: 0.16 },
        },
        {
          words: ["address", "change", "register"],
          co: [["moving", 0.8], ["email", 0.6], ["next order", 0.5], ["update", 0.45], ["account", 0.4], ["phone", 0.3]],
          docs: [
            "I moved and need to change my registered address.",
            "Will the address change apply to my next order?",
            "I can't change the email address I registered.",
          ],
        },
        {
          words: ["packaging", "damage", "exchange"],
          co: [["box", 0.85], ["scratch", 0.7], ["return", 0.5], ["photo", 0.45], ["days", 0.4], ["contents", 0.35]],
          docs: [
            "The box arrived with damage. Can I get an exchange?",
            "The packaging was poor, and the contents were scratched.",
            "How many days until the exchange arrives?",
          ],
        },
      ],
    },
  },
);

type T = (typeof text)["ja"];

const layout = [
  { x: 26, y: 37, sx: 7.5, sy: 11, n: 64, lx: 26, ly: 30.5, right: false },
  { x: 64, y: 24, sx: 6.5, sy: 9, n: 46, lx: 64, ly: 18.5, right: false },
  { x: 57, y: 72, sx: 6, sy: 8.5, n: 38, lx: 57, ly: 67, right: false },
  { x: 19, y: 81, sx: 5.5, sy: 7, n: 36, lx: 19, ly: 77, right: false },
  { x: 88, y: 46, sx: 4.5, sy: 8.5, n: 32, lx: 97, ly: 41, right: true },
  { x: 86, y: 84, sx: 4.5, sy: 6, n: 26, lx: 97, ly: 80.5, right: true },
] as const;

const total = layout.reduce((sum, c) => sum + c.n, 0);
const biggest = Math.max(...layout.map((c) => c.n));
const tones = [styles.tone0, styles.tone1, styles.tone2, styles.tone3, styles.tone4, styles.tone5];
const spots = [
  [17, 24],
  [50, 11],
  [83, 24],
  [83, 76],
  [50, 89],
  [17, 76],
] as const;

function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let v = s;
    v = Math.imul(v ^ (v >>> 15), v | 1);
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string) {
  let h = 2166136261;
  for (const ch of s) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const round = (v: number) => Math.round(v * 100) / 100;

type Dot = { k: number; x: number; y: number; style: CSSProperties };

const dots: Dot[] = (() => {
  const r = random(11);
  const gauss = () => {
    const g = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    return Math.max(-2.3, Math.min(2.3, g));
  };
  const out: Dot[] = [];
  layout.forEach((c, k) => {
    for (let j = 0; j < c.n; j++) {
      const x0 = round(3 + r() * 94);
      const y0 = round(4 + r() * 92);
      const x = round(Math.max(2, Math.min(98, c.x + gauss() * c.sx)));
      const y = round(Math.max(3, Math.min(97, c.y + gauss() * c.sy)));
      const d = `${Math.round(r() * 650)}ms`;
      out.push({ k, x, y, style: { "--x0": x0, "--y0": y0, "--x": x, "--y": y, "--d": d } as CSSProperties });
    }
  });
  return out;
})();

const chance = (i: number, w: number) => random(hash(`${i}:${w}`))();

const peekAt = dots.findIndex(
  (d, i) =>
    d.k === 0 && chance(i, 1) < 0.6 && d.y > layout[0].ly + 9 && d.y < layout[0].y + 9 && Math.abs(d.x - layout[0].x) < 5,
);

function vocab(topic: Topic): [string, number][] {
  return [
    ...topic.words.map((w, i): [string, number] => [w, [0.85, 0.6, 0.5][i]]),
    ...topic.co.map(([w, x]): [string, number] => [w, x * 0.35]),
    ...Object.entries(topic.cross ?? {}),
  ];
}

function marked(line: string, q: string): ReactNode {
  if (!q) return line;
  const lower = line.toLowerCase();
  const out: ReactNode[] = [];
  let at = 0;
  for (let i = lower.indexOf(q); i >= 0; i = lower.indexOf(q, at)) {
    if (i > at) out.push(line.slice(at, i));
    out.push(<mark key={i}>{line.slice(i, i + q.length)}</mark>);
    at = i + q.length;
  }
  out.push(line.slice(at));
  return out;
}

function Roll({ value }: { value: string }) {
  return (
    <span key={value} className={styles.roll}>
      {value}
    </span>
  );
}

function Words({ t, k, short }: { t: T; k: number; short?: boolean }) {
  const words = t.topics[k].words;
  return (
    <span className={styles.words}>
      {words.map((w, i) => (
        <span key={w} className={cx(i > 0 && styles.more, i > 0 && short && styles.hideNarrow)}>
          {i > 0 ? t.sep : null}
          {w}
        </span>
      ))}
    </span>
  );
}

type Doc = { k: number; j: number; line: string };

type DocProps = { t: T; doc: Doc; q: string; labeled: boolean; busy: boolean };

function DocBody({ t, doc, q, labeled, busy }: DocProps) {
  return (
    <>
      <span className={styles.docTop}>
        {labeled ? (
          <span className={cx(styles.chip, tones[doc.k])}>
            <i />
            {t.topics[doc.k].words[0]}
          </span>
        ) : (
          <span className={cx(styles.chip, styles.chipNone, busy && styles.chipBusy)}>{t.unlabeled}</span>
        )}
        <span className={styles.docId}>#{10231 + doc.k * 137 + doc.j * 29}</span>
      </span>
      <span className={styles.docLine}>{marked(doc.line, q)}</span>
    </>
  );
}

function DocCard(props: DocProps) {
  return (
    <li className={styles.doc}>
      <DocBody {...props} />
    </li>
  );
}

function Cooc({ center, co, k }: { center: string; co: [string, number][]; k: number }) {
  return (
    <div className={cx(styles.graph, tones[k])} role="img" aria-label={`${center}: ${co.map(([w]) => w).join(", ")}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.edges} aria-hidden="true">
        {co.map(([w, x], i) => (
          <line
            key={w}
            x1="50"
            y1="50"
            x2={spots[i][0]}
            y2={spots[i][1]}
            vectorEffect="non-scaling-stroke"
            style={{ "--i": i, strokeWidth: 1 + x * 3.2 } as CSSProperties}
          />
        ))}
      </svg>
      <span className={styles.hub}>{center}</span>
      {co.map(([w, x], i) => (
        <span
          key={w}
          className={cx(styles.leaf, x >= 0.6 && styles.leafStrong)}
          style={{ left: `${spots[i][0]}%`, top: `${spots[i][1]}%`, "--i": i } as CSSProperties}
        >
          {w}
        </span>
      ))}
    </div>
  );
}

type Phase = "idle" | "busy" | "done";

export function DocumentsDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const [phase, setPhase] = useState<Phase>("idle");
  const [query, setQuery] = useState("");
  const [typing, setTyping] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const [peek, setPeek] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const q = query.trim().toLowerCase();
  const vocabs = useMemo(() => t.topics.map(vocab), [t]);
  const hits = useMemo(
    () => (q ? dots.map((d, i) => vocabs[d.k].some(([w, p], j) => w.toLowerCase().includes(q) && chance(i, j) < p)) : null),
    [q, vocabs],
  );
  const counts = layout.map((c, k) => (hits ? dots.filter((d, i) => d.k === k && hits[i]).length : c.n));
  const found = counts.reduce((a, b) => a + b, 0);

  const run = useCallback(() => {
    clear();
    setPhase("busy");
    later(2050, () => setPhase("done"));
  }, [clear, later]);

  const reset = useCallback(() => {
    clear();
    setPhase("idle");
    setQuery("");
    setTyping(false);
    setSel(null);
    setPeek(null);
  }, [clear]);

  const script = useCallback(
    async (s: Script) => {
      await s.wait(1300);
      await s.tap("cluster");
      await s.wait(3100);
      await s.tap("search");
      await s.wait(300);
      await s.type(t.query, setQuery, 160);
      await s.wait(1400);
      await s.point("peek");
      setPeek(peekAt);
      await s.wait(2300);
      setPeek(null);
      await s.wait(250);
      await s.tap("topic-0");
      await s.wait(5400);
    },
    [t.query],
  );

  const done = phase === "done";
  const busy = phase === "busy";
  const placed = phase !== "idle";

  const docs: Doc[] = (() => {
    const all = t.topics.flatMap((topic, k) => topic.docs.map((line, j) => ({ k, j, line })));
    if (!q) return [0, 1].map((k) => all.find((d) => d.k === k)!);
    const order = layout.map((_, k) => k).sort((a, b) => counts[b] - counts[a]);
    const match = all.filter((d) => d.line.toLowerCase().includes(q));
    const first = order.flatMap((k) => match.filter((d) => d.k === k).slice(0, 1));
    return [...first, ...match.filter((d) => !first.includes(d))].slice(0, 2);
  })();

  const detail = (k: number) => {
    const topic = t.topics[k];
    const center = (q && vocabs[k].find(([w]) => w.toLowerCase().includes(q))?.[0]) || topic.words[0];
    const has = (line: string) => (q && line.toLowerCase().includes(q) ? 1 : 0);
    const lines = topic.docs
      .map((line, j) => ({ k, j, line }))
      .sort((a, b) => has(b.line) - has(a.line))
      .slice(0, 2);
    return (
      <div className={styles.view} key={`topic-${k}`}>
        <button type="button" className={styles.back} onClick={() => setSel(null)}>
          <Glyph name="back" stroke={2.2} />
          {t.all}
        </button>
        <span className={cx(styles.topicHead, tones[k])}>
          <i />
          <Words t={t} k={k} />
        </span>
        <span className={styles.topicMeta}>
          {t.count(layout[k].n)}
          {q ? <span className={styles.topicHits}>{t.hits(query.trim(), counts[k])}</span> : null}
        </span>
        <span className={styles.heading}>{t.cooccur}</span>
        <Cooc center={center} co={topic.co} k={k} />
        <span className={styles.heading}>{t.samples}</span>
        <ul className={styles.docs}>
          {lines.map((d) => (
            <DocCard key={d.j} t={t} doc={d} q={q} labeled busy={false} />
          ))}
        </ul>
      </div>
    );
  };

  const peekCard = (i: number) => {
    const d = dots[i];
    const lines = t.topics[d.k].docs;
    const j = Math.max(0, q ? lines.findIndex((line) => line.toLowerCase().includes(q)) : i % lines.length);
    return (
      <span
        key={i}
        className={cx(styles.peek, d.y < 36 && styles.peekBelow, tones[d.k])}
        style={{ "--x": d.x, "--y": d.y } as CSSProperties}
        aria-hidden="true"
      >
        <DocBody t={t} doc={{ k: d.k, j, line: lines[j] }} q={q} labeled={done} busy={busy} />
      </span>
    );
  };

  const overview = (
    <div className={styles.view} key="all">
      <span className={styles.heading}>
        {t.groups}
        {done ? <span className={styles.auto}>{t.auto}</span> : null}
      </span>
      <div className={styles.facets}>
        {done ? (
          layout.map((c, k) => (
            <button
              key={k}
              type="button"
              className={cx(styles.facet, tones[k], hits && counts[k] === 0 && styles.facetZero)}
              onClick={() => setSel(k)}
              data-demo={`facet-${k}`}
              style={{ "--i": k } as CSSProperties}
            >
              <i className={styles.swatch} />
              <Words t={t} k={k} short />
              <span className={styles.num}>
                <Roll value={String(counts[k])} />
              </span>
              <span className={styles.track}>
                {hits ? <i className={styles.trackAll} style={{ width: `${(c.n / biggest) * 100}%` }} /> : null}
                <i className={styles.trackHit} style={{ width: `${(counts[k] / biggest) * 100}%` }} />
              </span>
            </button>
          ))
        ) : busy ? (
          [0, 1, 2, 3].map((i) => <span key={i} className={styles.skeleton} style={{ "--i": i } as CSSProperties} />)
        ) : (
          <span className={cx(styles.facet, styles.facetNone)}>
            <i className={styles.swatch} />
            <span className={styles.words}>{t.unlabeled}</span>
            <span className={styles.num}>{hits ? found : total}</span>
            <span className={styles.track}>
              <i className={styles.trackHit} style={{ width: "100%" }} />
            </span>
          </span>
        )}
      </div>
      <span className={styles.heading}>
        {t.documents}
        <span className={styles.headingMeta}>
          <Roll value={q ? t.hits(query.trim(), found) : t.count(total)} />
        </span>
      </span>
      {docs.length ? (
        <ul className={styles.docs}>
          {docs.map((d) => (
            <DocCard key={`${d.k}-${d.j}`} t={t} doc={d} q={q} labeled={done} busy={busy} />
          ))}
        </ul>
      ) : (
        <span className={styles.empty}>{t.none}</span>
      )}
    </div>
  );

  return (
    <Stage lang={lang} caption={t.caption} script={script} reset={reset}>
      <Browser address={t.address} className={styles.window}>
        <div className={styles.bar}>
          <span className={styles.name}>
            <Glyph name="doc" className={styles.nameIcon} />
            {t.collection}
            <span className={styles.nameMeta}>{t.count(total)}</span>
          </span>
          <div
            className={cx(styles.search, (typing || query) && styles.searchOn)}
            onClick={() => setTyping(true)}
            data-demo="search"
          >
            <Glyph name="search" stroke={2} className={styles.searchIcon} />
            <span className={styles.field}>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onBlur={() => setTyping(false)}
                placeholder={t.placeholder}
                aria-label={t.placeholder}
                className={styles.input}
              />
              {typing ? (
                <span className={styles.ghost} aria-hidden="true">
                  <span>{query}</span>
                  <i className={styles.caret} />
                </span>
              ) : null}
            </span>
            {query ? (
              <button
                type="button"
                className={styles.clear}
                aria-label={t.clearSearch}
                onClick={(e) => {
                  e.stopPropagation();
                  setQuery("");
                }}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M5 5l6 6M11 5l-6 6" />
                </svg>
              </button>
            ) : null}
          </div>
          <button
            type="button"
            className={cx(styles.run, done && styles.runDone)}
            onClick={run}
            disabled={phase !== "idle"}
            data-demo="cluster"
          >
            {busy ? (
              <span className={styles.spin} aria-hidden="true" />
            ) : done ? (
              <Glyph name="check" stroke={2.6} />
            ) : (
              <Glyph name="wand" stroke={2} />
            )}
            {busy ? t.clustering : done ? t.clustered : t.cluster}
          </button>
          {busy ? <span className={styles.progress} aria-hidden="true" /> : null}
        </div>

        <div className={styles.body}>
          <div
            className={cx(
              styles.map,
              placed && styles.placed,
              hits && styles.searching,
              sel !== null && styles.picked,
            )}
            role="group"
            aria-label={t.map}
          >
            <div className={styles.plane}>
              {done
                ? layout.map((c, k) => (
                    <span
                      key={k}
                      className={cx(styles.halo, tones[k], sel === k && styles.haloOn)}
                      style={{ "--x": c.x, "--y": c.y, "--sx": c.sx, "--sy": c.sy, "--i": k } as CSSProperties}
                      aria-hidden="true"
                    />
                  ))
                : null}
              <div className={styles.dots} aria-hidden="true">
                {dots.map((d, i) => (
                  <span
                    key={i}
                    className={cx(
                      styles.dot,
                      tones[d.k],
                      hits?.[i] && styles.hit,
                      sel !== null && sel !== d.k && styles.off,
                      peek === i && styles.peeked,
                    )}
                    style={d.style}
                    onPointerEnter={() => setPeek(i)}
                    onPointerLeave={() => setPeek((p) => (p === i ? null : p))}
                    data-demo={i === peekAt ? "peek" : undefined}
                  />
                ))}
              </div>
              {done
                ? layout.map((c, k) => (
                    <button
                      key={k}
                      type="button"
                      className={cx(
                        styles.label,
                        tones[k],
                        c.right && styles.labelRight,
                        sel === k && styles.labelOn,
                        sel !== null && sel !== k && styles.labelOff,
                      )}
                      style={{ left: `${c.lx}%`, top: `${c.ly}%`, "--i": k } as CSSProperties}
                      onClick={() => setSel(k)}
                      data-demo={`topic-${k}`}
                    >
                      <i className={styles.swatch} />
                      <Words t={t} k={k} short />
                      <span className={styles.labelNum}>{c.n}</span>
                    </button>
                  ))
                : null}
              {peek !== null ? peekCard(peek) : null}
            </div>
          </div>
          <div className={styles.side}>{sel === null ? overview : detail(sel)}</div>
        </div>
      </Browser>
    </Stage>
  );
}
