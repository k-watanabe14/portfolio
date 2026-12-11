"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph, type GlyphName } from "./glyph";
import { Stage, type Script } from "./stage";
import styles from "./platform.module.css";

type Cell = string | readonly [raw: string, clean: string];
type Row = { src: number; cells: readonly [Cell, Cell, Cell, Cell]; dup?: boolean };

const text = byLanguage(
  {
    caption: "画面とデータはイメージです",
    address: "データ基盤",
    pipeline: "生産データの集約",
    run: "実行",
    sources: [
      { kind: "Excel・\u200BCSV", name: "生産実績_11月.xlsx" },
      { kind: "業務\u200Bシステム", name: "生産管理システム" },
      { kind: "申請・\u200B帳票", name: "作業日報" },
      { kind: "部署ごとの\u200Bファイル", name: "製造2課_集計.csv" },
    ],
    clean: "整形・\u200Bクレンジング",
    issues: ["日付の形式", "表記ゆれ", "重複"],
    store: "生産実績",
    analysis: "分析・可視化",
    ai: "生成 AI",
    rows: (n: number) => `${n.toLocaleString("ja")}行`,
    empty: "まだデータがありません",
    columns: ["日付", "部署", "品目", "数量", "元データ"],
    data: [
      { src: 0, cells: [["2026/11/4", "2026-11-04"], "製造1課", "部品A", ["1,200", "1200"]] },
      { src: 1, cells: ["2026-11-04", "製造2課", "部品B", "860"] },
      { src: 2, cells: [["11月5日", "2026-11-05"], ["製造一課", "製造1課"], "部品A", ["１，１５０", "1150"]] },
      { src: 3, cells: [["2026.11.05", "2026-11-05"], ["製造２課", "製造2課"], "部品C", ["540個", "540"]] },
      { src: 1, cells: ["2026-11-05", "製造3課", "部品D", "720"] },
      { src: 0, cells: [["2026/11/4", "2026-11-04"], "製造1課", "部品A", ["1,200", "1200"]], dup: true },
      { src: 2, cells: [["11/6", "2026-11-06"], "製造3課", "部品B", "430"] },
    ] satisfies Row[],
    month: "11月の生産数",
    unit: "個",
    depts: ["製造1課", "製造2課", "製造3課"],
    change: "前月比",
    daily: "日ごと",
    suggestions: ["11月の実績を部署ごとに要約して", "前の月より減った部署は？"],
    looking: "生産実績のテーブルを参照",
    answers: [
      "11月の生産数は合計 48,620個でした。製造1課が 21,340個で最も多く、製造2課が 15,880個、製造3課が 11,400個です。",
      "製造2課です。前の月の 16,890個から 15,880個へ、6% 減りました。ほかの部署は増えています。",
    ],
  },
  {
    en: {
      caption: "Screens and data are illustrative",
      address: "Data platform",
      pipeline: "Production data",
      run: "Run",
      sources: [
        { kind: "Excel and CSV", name: "production_nov.xlsx" },
        { kind: "Business systems", name: "Production system" },
        { kind: "Applications and forms", name: "Daily work reports" },
        { kind: "Department files", name: "line2_summary.csv" },
      ],
      clean: "Shape and clean",
      issues: ["Date formats", "Spelling", "Duplicates"],
      store: "production",
      analysis: "Analysis",
      ai: "Generative AI",
      rows: (n: number) => `${n.toLocaleString("en")} rows`,
      empty: "No data yet",
      columns: ["Date", "Line", "Part", "Qty", "Source"],
      data: [
        { src: 0, cells: [["11/4/2026", "2026-11-04"], "Line 1", "Part A", ["1,200", "1200"]] },
        { src: 1, cells: ["2026-11-04", "Line 2", "Part B", "860"] },
        { src: 2, cells: [["Nov 5", "2026-11-05"], ["Line One", "Line 1"], "Part A", ["1,150", "1150"]] },
        { src: 3, cells: [["2026.11.05", "2026-11-05"], ["line 2", "Line 2"], "Part C", ["540 pcs", "540"]] },
        { src: 1, cells: ["2026-11-05", "Line 3", "Part D", "720"] },
        { src: 0, cells: [["11/4/2026", "2026-11-04"], "Line 1", "Part A", ["1,200", "1200"]], dup: true },
        { src: 2, cells: [["11/6", "2026-11-06"], "Line 3", "Part B", "430"] },
      ] satisfies Row[],
      month: "Units produced in November",
      unit: "",
      depts: ["Line 1", "Line 2", "Line 3"],
      change: "vs Oct",
      daily: "Daily",
      suggestions: ["Summarize November by line", "Which line fell from last month?"],
      looking: "Querying the production table",
      answers: [
        "November produced 48,620 units in total. Line 1 made the most at 21,340, followed by Line 2 at 15,880 and Line 3 at 11,400.",
        "Line 2. It fell 6%, from 16,890 units in October to 15,880. The other lines grew.",
      ],
    },
  },
);

const sourceIcons: GlyphName[] = ["table", "server", "scroll", "folder"];
const sourceTone = [styles.tone0, styles.tone1, styles.tone2, styles.tone3];
const sourceSlot = [styles.src0, styles.src1, styles.src2, styles.src3];
const stateClass = { idle: undefined, busy: styles.busy, done: undefined };
const deptTotals = [21340, 15880, 11400];
const total = deptTotals.reduce((a, b) => a + b, 0);
const daily = [62, 70, 66, 74, 0, 0, 71, 78, 75, 69, 80, 0, 0, 77, 82, 79, 73, 84, 0, 0, 81, 76, 86, 83, 78, 0, 0, 85, 88, 80];
const storedRows = 1284;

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
const isPair = (c: Cell): c is readonly [string, string] => typeof c !== "string";
const sourceOf = (id: NodeId) => (/^s\d$/.test(id) ? Number(id[1]) : null);

function fixesOf(rows: readonly Row[]) {
  const list: { row: number; col: number }[] = [];
  rows.forEach((r, row) => {
    if (r.dup) return;
    r.cells.forEach((c, col) => {
      if (isPair(c)) list.push({ row, col });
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
  const rows = t.data;
  const fixes = fixesOf(rows);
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

  const run = useCallback(() => {
    clear();
    setRunId((n) => n + 1);
    setPhase("collect");
    setShown(0);
    setSrcDone(0);
    setFixed(0);
    setDup(0);
    rows.forEach((_, i) => later(380 + i * 230, () => setShown(i + 1)));
    [0, 1, 2, 3].forEach((k) => later(900 + k * 260, () => setSrcDone(k + 1)));
    const cleanAt = 380 + rows.length * 230 + 250;
    later(cleanAt, () => setPhase("clean"));
    fixes.forEach((_, j) => later(cleanAt + 500 + j * 170, () => setFixed(j + 1)));
    const dupAt = cleanAt + 500 + fixes.length * 170 + 150;
    later(dupAt, () => setDup(1));
    later(dupAt + 700, () => setDup(2));
    const loadAt = dupAt + 1050;
    later(loadAt, () => setPhase("load"));
    later(loadAt + 1300, () => setPhase("out"));
    later(loadAt + 2400, () => setPhase("done"));
  }, [clear, fixes, later, rows]);

  const ask = useCallback(
    (q: number) => {
      const full = t.answers[q];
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
    [lang, later, t.answers],
  );

  const reset = useCallback(() => {
    clear();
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
  const loaded = reached(phase, "load");
  const stored = reached(phase, "out");
  const view = sel === "bi" ? "bi" : sel === "ai" ? "ai" : "table";
  const focus = sourceOf(sel);

  const state = (id: NodeId): "idle" | "busy" | "done" => {
    const k = sourceOf(id);
    if (k !== null) {
      if (phase === "idle") return "idle";
      return phase === "collect" && srcDone <= k ? "busy" : "done";
    }
    const at: Phase = id === "clean" ? "clean" : id === "store" ? "load" : "out";
    if (!reached(phase, at)) return "idle";
    return phase === at ? "busy" : "done";
  };

  const fixedSet = new Set(fixes.slice(0, fixed).map((f) => `${f.row}-${f.col}`));
  const counts = [
    fixes.slice(0, fixed).filter((f) => f.col === 0).length,
    fixes.slice(0, fixed).filter((f) => f.col !== 0).length,
    dup ? 1 : 0,
  ];
  const visible = rows.slice(0, shown);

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
          <button type="button" className={styles.run} onClick={run} disabled={busy} data-demo="run">
            {busy ? <span className={styles.spinLight} aria-hidden="true" /> : <Glyph name="play" stroke={2} />}
            {t.run}
          </button>
        </div>

        <div className={styles.canvas} ref={canvas}>
          <svg className={styles.wires} aria-hidden="true">
            {edges.map((e, i) => (
              <path
                key={i}
                d={paths[i]}
                className={cx(
                  styles.wire,
                  phase === e.phase && styles.wireOn,
                  order.indexOf(phase) > order.indexOf(e.phase) && styles.wireDone,
                )}
              />
            ))}
          </svg>
          {edges.flatMap((e, i) =>
            phase === e.phase && paths[i]
              ? [0, 1, 2].map((p) => (
                  <span
                    key={`${runId}-${i}-${p}`}
                    className={cx(styles.packet, e.tone !== undefined && sourceTone[e.tone])}
                    style={{ offsetPath: `path("${paths[i]}")`, "--d": `${(e.tone ?? 0) * 0.14 + p * 0.36}s` } as CSSProperties}
                    aria-hidden="true"
                  />
                ))
              : [],
          )}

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
              cx(styles.source, sourceSlot[k]),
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
                      {counts[i]}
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
                <span key={String(stored)} className={styles.count}>
                  {stored ? t.rows(storedRows) : "—"}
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
                <span className={cx(styles.mini, reached(phase, "out") && styles.miniOn)} aria-hidden="true">
                  {[0.5, 0.85, 0.62, 1].map((h, i) => (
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
          {view === "table" ? (
            <div className={styles.view} key="table">
              <div className={styles.panelHead}>
                <Glyph name="table" className={styles.panelIcon} />
                <b>{t.store}</b>
                <span className={styles.tool}>BigQuery</span>
                {stored ? (
                  <span className={styles.panelMeta}>{t.rows(storedRows)}</span>
                ) : null}
              </div>
              {shown ? (
                <div className={styles.table} role="table">
                  <div className={cx(styles.tr, styles.th)} role="row">
                    {t.columns.map((c) => (
                      <span key={c} role="columnheader">
                        {c}
                      </span>
                    ))}
                  </div>
                  {visible.map((r) => {
                    const i = rows.indexOf(r);
                    return (
                      <div
                        key={i}
                        role="row"
                        className={cx(
                          styles.tr,
                          r.dup && dup >= 1 && styles.dup,
                          r.dup && dup === 2 && styles.gone,
                          focus !== null && r.src !== focus && styles.dim,
                        )}
                      >
                        {r.cells.map((c, col) => {
                          const pair = isPair(c);
                          const done = pair && (fixedSet.has(`${i}-${col}`) || (r.dup && dup >= 1));
                          const messy = pair && !done && reached(phase, "clean");
                          return (
                            <span
                              key={`${col}-${done ? 1 : 0}`}
                              role="cell"
                              className={cx(col === 3 && styles.numCell, messy && styles.messy, done && !r.dup && styles.fixed)}
                            >
                              {pair ? (done ? c[1] : c[0]) : c}
                            </span>
                          );
                        })}
                        <span role="cell" className={styles.srcCell}>
                          <i className={sourceTone[r.src]} />
                          <span>{t.sources[r.src].kind}</span>
                        </span>
                      </div>
                    );
                  })}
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
              {loaded ? (
                <div className={styles.board}>
                  <div className={styles.kpi}>
                    <span className={styles.kpiLabel}>{t.month}</span>
                    <span className={styles.kpiValue}>
                      {total.toLocaleString(lang)}
                      <small>{t.unit}</small>
                    </span>
                    <span className={styles.depts}>
                      {t.depts.map((d, i) => (
                        <span key={d} className={styles.dept} style={{ "--i": i } as CSSProperties}>
                          <span>{d}</span>
                          <span className={styles.deptTrack}>
                            <i style={{ width: `${(deptTotals[i] / deptTotals[0]) * 100}%` }} />
                          </span>
                          <b>{deptTotals[i].toLocaleString(lang)}</b>
                          <span className={styles.down}>{i === 1 ? `${t.change} −6%` : null}</span>
                        </span>
                      ))}
                    </span>
                  </div>
                  <div className={styles.daily}>
                    <span className={styles.kpiLabel}>{t.daily}</span>
                    <span className={styles.columns} aria-hidden="true">
                      {daily.map((v, i) => (
                        <i
                          key={i}
                          className={v ? undefined : styles.off}
                          style={{ "--h": v / 90, "--i": i } as CSSProperties}
                        />
                      ))}
                    </span>
                    <span className={styles.axis} aria-hidden="true">
                      <span>11/1</span>
                      <span>11/30</span>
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
                <div className={cx(styles.chat, !messages.length && styles.chatEmpty)}>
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
                            {t.answers[m.q].slice(0, m.shown)}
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
