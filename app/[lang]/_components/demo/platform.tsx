"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph, type GlyphName } from "./glyph";
import {
  changeOf,
  cleanCells,
  deptName,
  isWeekend,
  rawRows,
  runPipeline,
  type Item,
  type Result,
} from "./platform-data";
import { Stage, type Script } from "./stage";
import styles from "./platform.module.css";

type Down = { name: string; before: string; now: string; pct: number };

const text = byLanguage(
  {
    caption: "画面とデータはイメージです",
    address: "データ基盤",
    pipeline: "生産データの集約",
    run: "実行",
    sources: [
      { kind: "CSV", name: "生産実績_11月.csv" },
      { kind: "業務\u200Bシステム", name: "生産管理システム" },
      { kind: "申請・\u200B帳票", name: "作業日報" },
      { kind: "部署ごとの\u200Bファイル", name: "製造2課_集計.csv" },
    ],
    include: "取り込む",
    clean: "整形・\u200Bクレンジング",
    issues: ["日付の形式", "表記ゆれ", "重複"],
    store: "生産実績",
    analysis: "分析・可視化",
    ai: "生成 AI",
    rows: (n: number) => `${n.toLocaleString("ja")}行`,
    empty: "まだデータがありません",
    columns: ["日付", "部署", "品目", "数量", "元データ"],
    month: "11月の生産数",
    unit: "個",
    change: "前月比",
    daily: "日ごと",
    suggestions: ["11月の実績を部署ごとに要約して", "前の月より減った部署は？"],
    looking: "生産実績のテーブルを参照",
    summary: (total: string, list: readonly (readonly [string, string])[], missing: readonly string[]) =>
      `11月の生産数は合計 ${total}個でした。` +
      (list.length > 1
        ? `${list[0][0]}が ${list[0][1]}個で最も多く、${list
            .slice(1)
            .map(([n, v]) => `${n}が ${v}個`)
            .join("、")}です。`
        : list.length
          ? `${list[0][0]}が ${list[0][1]}個です。`
          : "") +
      (missing.length ? `${missing.join("と")}のデータはありません。` : ""),
    decline: (down: readonly Down[], othersUp: boolean, missing: readonly string[]) =>
      (down.length === 0
        ? "前の月より減った部署はありません。"
        : down.length === 1
          ? `${down[0].name}です。前の月の ${down[0].before}個から ${down[0].now}個へ、${down[0].pct}% 減りました。${othersUp ? "ほかの部署は増えています。" : ""}`
          : `${down.map((d) => d.name).join("と")}です。${down.map((d) => `${d.name}は ${d.before}個から ${d.now}個へ ${d.pct}%`).join("、")}減りました。`) +
      (missing.length ? `${missing.join("と")}は、11月のデータがありません。` : ""),
  },
  {
    en: {
      caption: "Screens and data are illustrative",
      address: "Data platform",
      pipeline: "Production data",
      run: "Run",
      sources: [
        { kind: "CSV files", name: "production_nov.csv" },
        { kind: "Busi\u00ADness sys\u00ADtems", name: "Production system" },
        { kind: "Appli\u00ADca\u00ADtions and forms", name: "Daily work reports" },
        { kind: "De\u00ADpart\u00ADment files", name: "line2_summary.csv" },
      ],
      include: "Include",
      clean: "Shape and clean",
      issues: ["Date formats", "Spelling", "Duplicates"],
      store: "production",
      analysis: "Analysis",
      ai: "Generative AI",
      rows: (n: number) => `${n.toLocaleString("en")} rows`,
      empty: "No data yet",
      columns: ["Date", "Line", "Part", "Qty", "Source"],
      month: "Units produced in November",
      unit: "",
      change: "vs Oct",
      daily: "Daily",
      suggestions: ["Summarize November by line", "Which line fell from last month?"],
      looking: "Querying the production table",
      summary: (total: string, list: readonly (readonly [string, string])[], missing: readonly string[]) =>
        `November produced ${total} units in total.` +
        (list.length > 1
          ? ` ${list[0][0]} made the most at ${list[0][1]}, followed by ${list
              .slice(1)
              .map(([n, v]) => `${n} at ${v}`)
              .join(" and ")}.`
          : list.length
            ? ` ${list[0][0]} made ${list[0][1]}.`
            : "") +
        (missing.length ? ` There is no data for ${missing.join(" and ")}.` : ""),
      decline: (down: readonly Down[], othersUp: boolean, missing: readonly string[]) =>
        (down.length === 0
          ? "No line fell from last month."
          : down.length === 1
            ? `${down[0].name}. It fell ${down[0].pct}%, from ${down[0].before} units in October to ${down[0].now}.${othersUp ? " The other lines grew." : ""}`
            : `${down.map((d) => d.name).join(" and ")}. ${down.map((d) => `${d.name} fell ${d.pct}%, from ${d.before} to ${d.now}`).join("; ")}.`) +
        (missing.length ? ` There is no November data for ${missing.join(" and ")}.` : ""),
    },
  },
);

const sourceIcons: GlyphName[] = ["table", "server", "scroll", "folder"];
const sourceTone = [styles.tone0, styles.tone1, styles.tone2, styles.tone3];
const sourceSlot = [styles.src0, styles.src1, styles.src2, styles.src3];
const stateClass = { idle: undefined, busy: styles.busy, done: undefined };
const allSources = [true, true, true, true] as const;
const skeleton = [0.5, 0.85, 0.62, 1];
const preview = 7;

type NodeId = "s0" | "s1" | "s2" | "s3" | "clean" | "store" | "bi" | "ai";
type Phase = "idle" | "collect" | "clean" | "load" | "out" | "done";
type Edge = { from: NodeId; to: NodeId; phase: Phase; tone?: number };
type Message = { q: number; state: "look" | "write" | "done"; shown: number };

const edges: Edge[] = [
  { from: "s0", to: "clean", phase: "collect", tone: 0 },
  { from: "s1", to: "clean", phase: "collect", tone: 1 },
  { from: "s2", to: "clean", phase: "collect", tone: 2 },
  { from: "s3", to: "clean", phase: "collect", tone: 3 },
  { from: "clean", to: "store", phase: "load" },
  { from: "store", to: "bi", phase: "out" },
  { from: "store", to: "ai", phase: "out" },
];
const order: Phase[] = ["idle", "collect", "clean", "load", "out", "done"];
const reached = (phase: Phase, at: Phase) => order.indexOf(phase) >= order.indexOf(at);
const sourceOf = (id: NodeId) => (/^s\d$/.test(id) ? Number(id[1]) : null);

function fixesOf(rows: readonly Item[]) {
  const list: { row: number; col: number }[] = [];
  rows.forEach((r, row) => {
    if (r.dup) return;
    r.cells.forEach((c, col) => {
      if (c !== r.clean[col]) list.push({ row, col });
    });
  });
  return list;
}

function curve(a: DOMRect, b: DOMRect, box: DOMRect) {
  const ax = a.left - box.left;
  const ay = a.top - box.top;
  const bx = b.left - box.left;
  const by = b.top - box.top;
  if (bx >= ax + a.width - 1) {
    const x1 = ax + a.width;
    const y1 = ay + a.height / 2;
    const x2 = bx;
    const y2 = by + b.height / 2;
    const k = (x2 - x1) / 2;
    return `M${x1} ${y1}C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}`;
  }
  const x1 = ax + a.width / 2;
  const y1 = ay + a.height;
  const x2 = bx + b.width / 2;
  const y2 = by;
  const k = (y2 - y1) / 2;
  return `M${x1} ${y1}C${x1} ${y1 + k} ${x2} ${y2 - k} ${x2} ${y2}`;
}

function Status({ state }: { state: "idle" | "busy" | "done" }) {
  if (state === "busy") return <span className={styles.spin} aria-hidden="true" />;
  if (state === "done") return <Glyph name="check" stroke={3} className={styles.ok} />;
  return <span className={styles.idle} aria-hidden="true" />;
}

export function PlatformDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const raw = rawRows(lang);
  const [include, setInclude] = useState<readonly boolean[]>(allSources);
  const [result, setResult] = useState<Result | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [runId, setRunId] = useState(0);
  const [shown, setShown] = useState(0);
  const [srcDone, setSrcDone] = useState(0);
  const [fixed, setFixed] = useState(0);
  const [dup, setDup] = useState(0);
  const [sel, setSel] = useState<NodeId>("store");
  const [messages, setMessages] = useState<Message[]>([]);
  const [paths, setPaths] = useState<string[]>([]);
  const canvas = useRef<HTMLDivElement>(null);
  const chat = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const rect = (id: NodeId) => el.querySelector<HTMLElement>(`[data-node="${id}"]`)?.getBoundingClientRect();
      setPaths(
        edges.map((e) => {
          const a = rect(e.from);
          const b = rect(e.to);
          return a && b ? curve(a, b, box) : "";
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll("[data-node]").forEach((n) => ro.observe(n));
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = chat.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const bySource = useMemo(
    () =>
      [0, 1, 2, 3].map((k) => {
        const mine = raw.filter((r) => r.src === k);
        return {
          count: mine.length,
          rows: mine.slice(0, preview).map((r) => ({ cells: r.cells, clean: cleanCells(r, lang)?.cells ?? r.cells })),
        };
      }),
    [lang, raw],
  );

  const answers = useMemo(() => {
    if (!result) return ["", ""];
    const f = (n: number) => n.toLocaleString(lang);
    const names = result.depts.map((_, i) => deptName(i, lang));
    const present = result.depts.map((v, i) => [i, v] as const).filter(([, v]) => v > 0);
    const missing = result.depts.flatMap((v, i) => (v > 0 ? [] : [names[i]]));
    const total = result.depts.reduce((a, b) => a + b, 0);
    const list = [...present].sort((a, b) => b[1] - a[1]).map(([i, v]) => [names[i], f(v)] as const);
    const moves = present.map(([i, v]) => ({
      name: names[i],
      before: f(result.prev[i]),
      now: f(v),
      pct: changeOf(v, result.prev[i]),
    }));
    const down = moves.filter((m) => m.pct < 0).map((m) => ({ ...m, pct: -m.pct }));
    const up = moves.filter((m) => m.pct > 0);
    return [
      t.summary(f(total), list, missing),
      t.decline(down, down.length === 1 && up.length > 0 && up.length === moves.length - 1, missing),
    ];
  }, [lang, result, t]);

  const run = useCallback(() => {
    if (!include.some(Boolean)) return;
    clear();
    const res = runPipeline(lang, include);
    const fixes = fixesOf(res.sample);
    const live = include.filter(Boolean).length;
    setResult(res);
    setRunId((n) => n + 1);
    setPhase("collect");
    setShown(0);
    setSrcDone(0);
    setFixed(0);
    setDup(0);
    setMessages([]);
    setSel((s) => (sourceOf(s) === null ? s : "store"));
    res.sample.forEach((_, i) => later(380 + i * 230, () => setShown(i + 1)));
    Array.from({ length: live }, (_, k) => later(900 + k * 260, () => setSrcDone(k + 1)));
    const cleanAt = 380 + res.sample.length * 230 + 250;
    later(cleanAt, () => setPhase("clean"));
    fixes.forEach((_, j) => later(cleanAt + 500 + j * 170, () => setFixed(j + 1)));
    const dupAt = cleanAt + 500 + fixes.length * 170 + 150;
    later(dupAt, () => setDup(1));
    later(dupAt + 700, () => setDup(2));
    const loadAt = dupAt + 1050;
    later(loadAt, () => setPhase("load"));
    later(loadAt + 1300, () => setPhase("out"));
    later(loadAt + 2400, () => setPhase("done"));
  }, [clear, include, lang, later]);

  const ask = useCallback(
    (q: number) => {
      const full = answers[q];
      setMessages((m) => [...m, { q, state: "look", shown: 0 }]);
      const patch = (p: Partial<Message>) =>
        setMessages((m) => m.map((x) => (x.q === q && x.state !== "done" ? { ...x, ...p } : x)));
      later(1000, () => patch({ state: "write" }));
      const step = lang === "ja" ? 2 : 4;
      for (let n = step, k = 0; n < full.length + step; n += step, k++) {
        later(1100 + k * 36, () => patch({ shown: Math.min(n, full.length) }));
      }
      later(1100 + Math.ceil(full.length / step) * 36 + 200, () => patch({ state: "done" }));
    },
    [answers, lang, later],
  );

  const reset = useCallback(() => {
    clear();
    setInclude(allSources);
    setResult(null);
    setPhase("idle");
    setShown(0);
    setSrcDone(0);
    setFixed(0);
    setDup(0);
    setSel("store");
    setMessages([]);
  }, [clear]);

  const script = useCallback(async (s: Script) => {
    await s.wait(700);
    await s.tap("node-s2");
    await s.wait(2200);
    await s.tap("run");
    await s.wait(8300);
    await s.tap("node-bi");
    await s.wait(3400);
    await s.tap("node-ai");
    await s.wait(800);
    await s.tap("ask-0");
    await s.wait(5600);
  }, []);

  const busy = phase !== "idle" && phase !== "done";
  const loaded = reached(phase, "load") && result !== null;
  const stored = reached(phase, "out") && result !== null;
  const ran = result?.include ?? allSources;
  const lanes = ran.flatMap((on, k) => (on ? [k] : []));
  const focus = sourceOf(sel);
  const view = focus !== null ? "source" : sel === "bi" ? "bi" : sel === "ai" ? "ai" : "table";

  const state = (id: NodeId): "idle" | "busy" | "done" => {
    const k = sourceOf(id);
    if (k !== null) {
      if (phase === "idle" || !ran[k]) return "idle";
      return phase === "collect" && srcDone <= lanes.indexOf(k) ? "busy" : "done";
    }
    const at: Phase = id === "clean" ? "clean" : id === "store" ? "load" : "out";
    if (!reached(phase, at)) return "idle";
    return phase === at ? "busy" : "done";
  };

  const sample = result?.sample ?? [];
  const fixes = fixesOf(sample);
  const fixedSet = new Set(fixes.slice(0, fixed).map((f) => `${f.row}-${f.col}`));
  const progress = reached(phase, "load") ? 1 : fixes.length ? fixed / fixes.length : reached(phase, "clean") ? 1 : 0;
  const counts = result
    ? [Math.round(result.counts[0] * progress), Math.round(result.counts[1] * progress), dup ? result.counts[2] : 0]
    : [0, 0, 0];
  const visible = sample.slice(0, shown);
  const total = result ? result.depts.reduce((a, b) => a + b, 0) : 0;
  const top = result ? Math.max(...result.depts, 1) : 1;
  const peak = result ? Math.max(...result.daily, 1) : 1;
  const week = result ? Math.max(...result.weekly, 1) : 1;
  const bars = stored && result ? result.weekly.map((v) => v / week) : skeleton;

  const node = (id: NodeId, body: ReactNode, extra?: string) => (
    <button
      key={id}
      type="button"
      data-node={id}
      data-demo={`node-${id}`}
      className={cx(styles.node, extra, sel === id && styles.nodeOn, stateClass[state(id)])}
      onClick={() => setSel(id)}
      aria-pressed={sel === id}
    >
      {body}
    </button>
  );

  return (
    <Stage lang={lang} caption={t.caption} script={script} reset={reset}>
      <Browser address={t.address} className={styles.window}>
        <div className={styles.bar}>
          <span className={styles.name}>
            <Glyph name="bolt" className={styles.nameIcon} />
            {t.pipeline}
          </span>
          <button
            type="button"
            className={styles.run}
            onClick={run}
            disabled={busy || !include.some(Boolean)}
            data-demo="run"
          >
            {busy ? <span className={styles.spinLight} aria-hidden="true" /> : <Glyph name="play" stroke={2} />}
            {t.run}
          </button>
        </div>

        <div className={styles.canvas} ref={canvas}>
          <svg className={styles.wires} aria-hidden="true">
            {edges.map((e, i) => {
              const k = sourceOf(e.from);
              const off = k !== null && !include[k];
              const live = k === null || ran[k];
              return (
                <path
                  key={i}
                  d={paths[i]}
                  className={cx(
                    styles.wire,
                    off && styles.wireOff,
                    live && phase === e.phase && styles.wireOn,
                    live && order.indexOf(phase) > order.indexOf(e.phase) && styles.wireDone,
                  )}
                />
              );
            })}
          </svg>
          {edges.flatMap((e, i) => {
            const k = sourceOf(e.from);
            return phase === e.phase && paths[i] && (k === null || ran[k])
              ? [0, 1, 2].map((p) => (
                  <span
                    key={`${runId}-${i}-${p}`}
                    className={cx(styles.packet, e.tone !== undefined && sourceTone[e.tone])}
                    style={
                      {
                        offsetPath: `path("${paths[i]}")`,
                        "--d": `${(e.tone ?? 0) * 0.14 + p * 0.36}s`,
                      } as CSSProperties
                    }
                    aria-hidden="true"
                  />
                ))
              : [];
          })}

          {t.sources.map((src, k) =>
            node(
              `s${k}` as NodeId,
              <>
                <span className={cx(styles.icon, sourceTone[k])}>
                  <Glyph name={sourceIcons[k]} />
                </span>
                <span className={styles.label}>
                  <b>{src.kind}</b>
                  <small>{src.name}</small>
                </span>
                <Status state={state(`s${k}` as NodeId)} />
              </>,
              cx(styles.source, sourceSlot[k], !include[k] && styles.off),
            ),
          )}

          {node(
            "clean",
            <>
              <span className={styles.head}>
                <span className={cx(styles.icon, styles.toneInk)}>
                  <Glyph name="wand" />
                </span>
                <b>{t.clean}</b>
                <Status state={state("clean")} />
              </span>
              <span className={styles.issues}>
                {t.issues.map((label, i) => (
                  <span key={label}>
                    {label}
                    <b key={counts[i]} className={styles.count}>
                      {counts[i].toLocaleString(lang)}
                    </b>
                  </span>
                ))}
              </span>
            </>,
            styles.cleanNode,
          )}

          {node(
            "store",
            <>
              <span className={styles.head}>
                <span className={cx(styles.icon, styles.toneAccent)}>
                  <Glyph name="database" />
                </span>
                <b>{t.store}</b>
                <Status state={state("store")} />
              </span>
              <span className={styles.meta}>
                <span className={styles.tool}>BigQuery</span>
                <span key={`${runId}-${stored}`} className={styles.count}>
                  {stored && result ? t.rows(result.rows) : "—"}
                </span>
              </span>
            </>,
            styles.storeNode,
          )}

          {node(
            "bi",
            <>
              <span className={styles.head}>
                <span className={cx(styles.icon, styles.toneBi)}>
                  <Glyph name="chart" />
                </span>
                <b>{t.analysis}</b>
                <Status state={state("bi")} />
              </span>
              <span className={styles.meta}>
                <span className={styles.tool}>Power BI</span>
                <span
                  key={`${runId}-${stored}`}
                  className={cx(styles.mini, stored && styles.miniOn)}
                  aria-hidden="true"
                >
                  {bars.map((h, i) => (
                    <i key={i} style={{ "--h": h, "--i": i } as CSSProperties} />
                  ))}
                </span>
              </span>
            </>,
            styles.biNode,
          )}

          {node(
            "ai",
            <>
              <span className={styles.head}>
                <span className={cx(styles.icon, styles.toneAi)}>
                  <Glyph name="sparkle" />
                </span>
                <b>{t.ai}</b>
                <Status state={state("ai")} />
              </span>
              <span className={styles.meta}>
                <span className={styles.tool}>Gemini</span>
              </span>
            </>,
            styles.aiNode,
          )}
        </div>

        <div className={styles.panel}>
          {view === "source" && focus !== null ? (
            <div className={styles.view} key={`src-${focus}`}>
              <div className={styles.panelHead}>
                <span className={cx(styles.icon, styles.panelSrc, sourceTone[focus])}>
                  <Glyph name={sourceIcons[focus]} />
                </span>
                <b>{t.sources[focus].kind}</b>
                <span className={cx(styles.tool, styles.srcName)}>{t.sources[focus].name}</span>
                <span className={styles.panelMeta}>{t.rows(bySource[focus].count)}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={include[focus]}
                  className={styles.switch}
                  onClick={() => setInclude((v) => v.map((on, k) => (k === focus ? !on : on)))}
                  data-demo={`include-${focus}`}
                >
                  <span className={styles.track} aria-hidden="true">
                    <i />
                  </span>
                  {t.include}
                </button>
              </div>
              <div
                className={cx(styles.table, styles.raw)}
                role="table"
                tabIndex={0}
                aria-label={t.sources[focus].name}
              >
                <div className={cx(styles.tr, styles.th)} role="row">
                  {t.columns.slice(0, 4).map((c) => (
                    <span key={c} role="columnheader">
                      {c}
                    </span>
                  ))}
                </div>
                {bySource[focus].rows.map((r, i) => (
                  <div key={i} role="row" className={styles.tr}>
                    {r.cells.map((c, col) => (
                      <span
                        key={col}
                        role="cell"
                        className={cx(col === 3 && styles.numCell, c !== r.clean[col] && styles.messy)}
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {view === "table" ? (
            <div className={styles.view} key="table">
              <div className={styles.panelHead}>
                <Glyph name="table" className={styles.panelIcon} />
                <b>{t.store}</b>
                <span className={styles.tool}>BigQuery</span>
                {stored && result ? <span className={styles.panelMeta}>{t.rows(result.rows)}</span> : null}
              </div>
              {shown ? (
                <div className={styles.table} role="table" tabIndex={0} aria-label={t.store}>
                  <div className={cx(styles.tr, styles.th)} role="row">
                    {t.columns.map((c) => (
                      <span key={c} role="columnheader">
                        {c}
                      </span>
                    ))}
                  </div>
                  {visible.map((r, i) => (
                    <div
                      key={`${runId}-${i}`}
                      role="row"
                      className={cx(styles.tr, r.dup && dup >= 1 && styles.dup, r.dup && dup === 2 && styles.gone)}
                    >
                      {r.cells.map((c, col) => {
                        const pair = c !== r.clean[col];
                        const done = pair && (fixedSet.has(`${i}-${col}`) || (r.dup && dup >= 1));
                        const messy = pair && !done && reached(phase, "clean");
                        return (
                          <span
                            key={`${col}-${done ? 1 : 0}`}
                            role="cell"
                            className={cx(
                              col === 3 && styles.numCell,
                              messy && styles.messy,
                              done && !r.dup && styles.fixed,
                            )}
                          >
                            {done ? r.clean[col] : c}
                          </span>
                        );
                      })}
                      <span role="cell" className={styles.srcCell}>
                        <i className={sourceTone[r.src]} />
                        <span>{t.sources[r.src].kind}</span>
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className={styles.empty}>{t.empty}</span>
              )}
            </div>
          ) : null}

          {view === "bi" ? (
            <div className={styles.view} key="bi">
              <div className={styles.panelHead}>
                <Glyph name="chart" className={styles.panelIcon} />
                <b>{t.analysis}</b>
                <span className={styles.tool}>Power BI</span>
              </div>
              {loaded && result ? (
                <div className={styles.board} key={runId}>
                  <div className={styles.kpi}>
                    <span className={styles.kpiLabel}>{t.month}</span>
                    <span className={styles.kpiValue}>
                      {total.toLocaleString(lang)}
                      <small>{t.unit}</small>
                    </span>
                    <span className={styles.depts}>
                      {result.depts.map((v, i) => {
                        const pct = v ? changeOf(v, result.prev[i]) : null;
                        return (
                          <span key={i} className={styles.dept} style={{ "--i": i } as CSSProperties}>
                            <span>{deptName(i, lang)}</span>
                            <span className={styles.deptTrack}>
                              <i style={{ width: `${(v / top) * 100}%` }} />
                            </span>
                            <b>{v.toLocaleString(lang)}</b>
                            <span className={cx(styles.change, pct !== null && pct < 0 && styles.down)}>
                              {pct === null
                                ? "—"
                                : `${t.change} ${pct > 0 ? "+" : pct < 0 ? "−" : "±"}${Math.abs(pct)}%`}
                            </span>
                          </span>
                        );
                      })}
                    </span>
                  </div>
                  <div className={styles.daily}>
                    <span className={styles.kpiLabel}>{t.daily}</span>
                    <span className={styles.columns} aria-hidden="true">
                      {result.daily.map((v, i) => (
                        <i
                          key={i}
                          className={isWeekend(i + 1) || !v ? styles.dayOff : undefined}
                          style={{ "--h": v / peak, "--i": i } as CSSProperties}
                        />
                      ))}
                    </span>
                    <span className={styles.axis} aria-hidden="true">
                      <span>11/1</span>
                      <span>11/{result.daily.length}</span>
                    </span>
                  </div>
                </div>
              ) : (
                <span className={styles.empty}>{t.empty}</span>
              )}
            </div>
          ) : null}

          {view === "ai" ? (
            <div className={styles.view} key="ai">
              <div className={styles.panelHead}>
                <Glyph name="sparkle" className={styles.panelIcon} />
                <b>{t.ai}</b>
                <span className={styles.tool}>Gemini</span>
              </div>
              {loaded ? (
                <div ref={chat} className={cx(styles.chat, !messages.length && styles.chatEmpty)}>
                  {messages.map((m) => (
                    <div key={m.q} className={styles.turn}>
                      <span className={styles.ask}>{t.suggestions[m.q]}</span>
                      <span className={styles.reply}>
                        <span className={styles.avatar}>
                          <Glyph name="sparkle" />
                        </span>
                        {m.state === "look" ? (
                          <span className={styles.looking}>
                            <span className={styles.spin} aria-hidden="true" />
                            <span className={styles.shine}>{t.looking}</span>
                          </span>
                        ) : (
                          <span className={styles.answer}>
                            {answers[m.q].slice(0, m.shown)}
                            {m.state === "write" ? <span className={styles.caret} aria-hidden="true" /> : null}
                            {m.state === "done" ? (
                              <span className={styles.cite}>
                                <Glyph name="database" />
                                {t.store} ・ BigQuery
                              </span>
                            ) : null}
                          </span>
                        )}
                      </span>
                    </div>
                  ))}
                  <span className={styles.suggest}>
                    {t.suggestions.map((q, i) =>
                      messages.some((m) => m.q === i) ? null : (
                        <button
                          key={q}
                          type="button"
                          className={styles.chip}
                          onClick={() => ask(i)}
                          disabled={messages.some((m) => m.state !== "done")}
                          data-demo={`ask-${i}`}
                        >
                          <Glyph name="sparkle" />
                          {q}
                        </button>
                      ),
                    )}
                  </span>
                </div>
              ) : (
                <span className={styles.empty}>{t.empty}</span>
              )}
            </div>
          ) : null}
        </div>
      </Browser>
    </Stage>
  );
}
