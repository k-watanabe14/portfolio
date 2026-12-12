"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import { Stage, useClock, type Script } from "./stage";
import { centerTerm, cooccur, dotStyles, type Model, type Prepared } from "./documents-model";
import styles from "./documents.module.css";

const text = byLanguage(
  {
    caption: "画面と文書はイメージです",
    address: "文書の分析",
    collection: "問い合わせ",
    count: (n: number) => `${n.toLocaleString("ja")}件`,
    placeholder: "キーワードで検索",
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
    drop: "ファイルをここにドロップ",
    choose: "ファイルを選ぶ",
    files: "ファイル",
    noFiles: "まだありません",
    fileName: (m: string) => `問い合わせ_2026-${m}`,
  },
  {
    en: {
      caption: "Screens and text are illustrative",
      address: "Text analytics",
      collection: "Inquiries",
      count: (n: number) => `${n.toLocaleString("en")} docs`,
      placeholder: "Search",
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
      drop: "Drop files here",
      choose: "Choose files",
      files: "Files",
      noFiles: "No files yet",
      fileName: (m: string) => `inquiries_2026-${m}`,
    },
  },
);

type T = (typeof text)["ja"];

const tones = [styles.tone0, styles.tone1, styles.tone2, styles.tone3, styles.tone4, styles.tone5];
const spots = [
  [17, 24],
  [50, 11],
  [83, 24],
  [83, 76],
  [50, 89],
  [17, 76],
] as const;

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

function Words({ t, words, short }: { t: T; words: string[]; short?: boolean }) {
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

function distinct(model: Model, list: number[], n: number) {
  const seen = new Set<string>();
  const out: number[] = [];
  for (const i of list) {
    if (seen.has(model.lines[i])) continue;
    seen.add(model.lines[i]);
    out.push(i);
    if (out.length === n) break;
  }
  return out;
}

type DocProps = { t: T; model: Prepared; i: number; q: string; labeled: boolean; busy: boolean };

function DocBody({ t, model, i, q, labeled, busy }: DocProps) {
  const k = model.of[i];
  return (
    <>
      <span className={styles.docTop}>
        {labeled ? (
          <span className={cx(styles.chip, tones[k])}>
            <i />
            {model.clusters[k].words[0]}
          </span>
        ) : (
          <span className={cx(styles.chip, styles.chipNone, busy && styles.chipBusy)}>{t.unlabeled}</span>
        )}
        <span className={styles.docId}>#{model.ids[i]}</span>
      </span>
      <span className={styles.docLine}>{marked(model.lines[i], q)}</span>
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
            style={{ "--i": i, strokeWidth: 1 + x * 3.2 }}
          />
        ))}
      </svg>
      <span className={styles.hub}>{center}</span>
      {co.map(([w, x], i) => (
        <span
          key={w}
          className={cx(styles.leaf, x >= 0.6 && styles.leafStrong)}
          style={{ left: `${spots[i][0]}%`, top: `${spots[i][1]}%`, "--i": i }}
        >
          {w}
        </span>
      ))}
    </div>
  );
}

type Phase = "idle" | "busy" | "done";
type Load = "empty" | "upload" | "read" | "ready";

const months = ["09", "10", "11"];
const upStart = [0, 160, 320];
const upTake = [700, 880, 1040];
const TICK = 100;
const upEnd = Math.max(...upStart.map((a, k) => a + upTake[k]));
const READ_STEPS = 18;
const READ_STEP = 90;

export function DocumentsDemo({ lang, model }: { lang: Language; model: Prepared }) {
  const t = text[lang];
  const dots = useMemo(() => dotStyles(model), [model]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [query, setQuery] = useState("");
  const [typing, setTyping] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const [peek, setPeek] = useState<number | null>(null);
  const [load, setLoad] = useState<Load>("empty");
  const [tick, setTick] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const timer = useClock();
  const { later, clear } = timer;

  const q = query.trim().toLowerCase();
  const total = model.lines.length;
  const biggest = Math.max(...model.clusters.map((c) => c.n));
  const hits = useMemo(() => (q ? model.lines.map((line) => line.toLowerCase().includes(q)) : null), [q, model]);
  const counts = model.clusters.map((c) => (hits ? c.members.filter((i) => hits[i]).length : c.n));
  const found = hits ? hits.filter(Boolean).length : total;
  const ready = load === "ready";
  const parts = [Math.round(total * 0.32), Math.round(total * 0.335)];
  parts.push(total - parts[0] - parts[1]);
  const sent = (k: number) => Math.min(1, Math.max(0, (tick * TICK - upStart[k]) / upTake[k]));

  const upload = useCallback(() => {
    clear();
    setLoad("upload");
    setTick(0);
    setLoaded(0);
    const ticks = Math.ceil(upEnd / TICK);
    for (let j = 1; j <= ticks; j++) later(j * TICK, () => setTick(j));
    const start = ticks * TICK + 300;
    later(start, () => setLoad("read"));
    for (let j = 1; j <= READ_STEPS; j++)
      later(start + j * READ_STEP, () => setLoaded(Math.round((total * j) / READ_STEPS)));
    later(start + READ_STEPS * READ_STEP + 350, () => setLoad("ready"));
  }, [clear, later, total]);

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
    setLoad("empty");
    setTick(0);
    setLoaded(0);
  }, [clear]);

  const script = useCallback(
    async (s: Script) => {
      await s.wait(900);
      await s.tap("upload");
      await s.wait(4300);
      await s.tap("cluster");
      await s.wait(3100);
      await s.tap("search");
      await s.wait(300);
      await s.type(model.query, setQuery, 160);
      await s.wait(1400);
      await s.point("peek");
      setPeek(model.peekAt);
      await s.wait(2300);
      setPeek(null);
      await s.wait(250);
      await s.tap("topic-0");
      await s.wait(5400);
    },
    [model],
  );

  const done = phase === "done";
  const busy = phase === "busy";
  const placed = phase !== "idle";

  const docs: number[] = (() => {
    const latest = model.lines.map((_, i) => model.lines.length - 1 - i);
    if (!hits) return distinct(model, latest, 2);
    const match = latest.filter((i) => hits[i]);
    if (!done) return distinct(model, match, 2);
    const order = model.clusters.map((_, k) => k).sort((a, b) => counts[b] - counts[a] || a - b);
    const first = order.flatMap((k) => model.clusters[k].members.filter((i) => hits[i]).slice(0, 1));
    return distinct(model, [...first, ...match.filter((i) => !first.includes(i))], 2);
  })();

  const detail = (k: number) => {
    const cluster = model.clusters[k];
    const center = centerTerm(model, k, q);
    const lines = hits
      ? [...cluster.members.filter((i) => hits[i]), ...cluster.members.filter((i) => !hits[i])]
      : cluster.members;
    return (
      <div className={styles.view} key={`topic-${k}`}>
        <button type="button" className={styles.back} onClick={() => setSel(null)}>
          <Glyph name="back" stroke={2.2} />
          {t.all}
        </button>
        <span className={cx(styles.topicHead, tones[k])}>
          <i />
          <Words t={t} words={cluster.words} />
        </span>
        <span className={styles.topicMeta}>
          {t.count(cluster.n)}
          {q ? <span className={styles.topicHits}>{t.hits(query.trim(), counts[k])}</span> : null}
        </span>
        <span className={styles.heading}>{t.cooccur}</span>
        <Cooc center={model.terms[center]} co={cooccur(model, k, center)} k={k} />
        <span className={styles.heading}>{t.samples}</span>
        <ul className={styles.docs}>
          {distinct(model, lines, 2).map((i) => (
            <DocCard key={i} t={t} model={model} i={i} q={q} labeled busy={false} />
          ))}
        </ul>
      </div>
    );
  };

  const peekCard = (i: number) => {
    const p = model.at[i];
    const y = placed ? p.y : p.y0;
    return (
      <span
        key={i}
        className={cx(styles.peek, y < 36 && styles.peekBelow, tones[model.of[i]])}
        style={{ "--x": placed ? p.x : p.x0, "--y": y }}
        aria-hidden="true"
      >
        <DocBody t={t} model={model} i={i} q={q} labeled={done} busy={busy} />
      </span>
    );
  };

  const filesView = (
    <div className={styles.view} key="files">
      <span className={styles.heading}>
        {t.files}
        {load !== "empty" ? <span className={styles.headingMeta}>{months.length}</span> : null}
      </span>
      {load === "empty" ? (
        <span className={styles.empty}>{t.noFiles}</span>
      ) : (
        <ul className={styles.files}>
          {months.map((m, k) => {
            const p = sent(k);
            return (
              <li key={m} className={cx(styles.file, p >= 1 && styles.fileDone)} style={{ "--i": k }}>
                <Glyph name="doc" className={styles.fileIcon} />
                <span className={styles.fileName}>{t.fileName(m)}</span>
                <span className={styles.fileMeta}>
                  {p >= 1 ? (
                    <>
                      {t.count(parts[k])}
                      <Glyph name="check" stroke={2.6} className={styles.fileCheck} />
                    </>
                  ) : (
                    `${Math.round(p * 100)}%`
                  )}
                </span>
                <span className={styles.fileTrack} aria-hidden="true">
                  <i style={{ width: `${p * 100}%` }} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {load === "read" ? (
        <span className={styles.heading}>
          {t.documents}
          <span className={styles.headingMeta}>{t.count(loaded)}</span>
        </span>
      ) : null}
    </div>
  );

  const overview = (
    <div className={styles.view} key="all">
      <span className={styles.heading}>
        {t.groups}
        {done ? <span className={styles.auto}>{t.auto}</span> : null}
      </span>
      <div className={styles.facets}>
        {done ? (
          model.clusters.map((c, k) => (
            <button
              key={k}
              type="button"
              className={cx(styles.facet, tones[k], hits && counts[k] === 0 && styles.facetZero)}
              onClick={() => setSel(k)}
              data-demo={`facet-${k}`}
              style={{ "--i": k }}
            >
              <i className={styles.swatch} />
              <Words t={t} words={c.words} short />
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
          [0, 1, 2, 3].map((i) => <span key={i} className={styles.skeleton} style={{ "--i": i }} />)
        ) : (
          <span className={cx(styles.facet, styles.facetNone)}>
            <i className={styles.swatch} />
            <span className={styles.words}>{t.unlabeled}</span>
            <span className={styles.num}>{found}</span>
            <span className={styles.track}>
              <i className={styles.trackHit} style={{ width: `${(found / total) * 100}%` }} />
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
          {docs.map((i) => (
            <DocCard key={i} t={t} model={model} i={i} q={q} labeled={done} busy={busy} />
          ))}
        </ul>
      ) : (
        <span className={styles.empty}>{t.none}</span>
      )}
    </div>
  );

  return (
    <Stage lang={lang} caption={t.caption} clock={timer} script={script} reset={reset}>
      <Browser address={t.address} className={styles.window}>
        <div className={styles.bar}>
          <span className={styles.name}>
            <Glyph name="doc" className={styles.nameIcon} />
            {t.collection}
            <span className={styles.nameMeta}>{ready ? t.count(total) : load === "read" ? t.count(loaded) : "—"}</span>
          </span>
          <div
            className={cx(styles.search, (typing || query) && styles.searchOn, !ready && styles.searchOff)}
            onClick={() => ready && setTyping(true)}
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
                disabled={!ready}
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
            className={cx(styles.run, done && styles.runDone, !ready && styles.runOff)}
            onClick={run}
            disabled={phase !== "idle" || !ready}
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
          {busy || load === "upload" || load === "read" ? (
            <span className={styles.progress} aria-hidden="true" />
          ) : null}
        </div>

        <div className={styles.body}>
          <div
            className={cx(
              styles.map,
              placed && styles.placed,
              hits && styles.searching,
              sel !== null && styles.picked,
              (load === "empty" || load === "upload") && styles.blank,
            )}
            role="group"
            aria-label={t.map}
          >
            <div className={styles.plane}>
              {done
                ? model.clusters.map((c, k) => (
                    <span
                      key={k}
                      className={cx(styles.halo, tones[k], sel === k && styles.haloOn)}
                      style={{ "--x": c.x, "--y": c.y, "--sx": c.rx * 0.55, "--sy": c.ry * 0.55, "--i": k }}
                      aria-hidden="true"
                    />
                  ))
                : null}
              <div className={styles.dots} aria-hidden="true">
                {dots.map((style, i) => (
                  <span
                    key={i}
                    className={cx(
                      styles.dot,
                      tones[model.of[i]],
                      hits?.[i] && styles.hit,
                      sel !== null && sel !== model.of[i] && styles.off,
                      peek === i && styles.peeked,
                      load === "read" && i >= loaded && styles.unread,
                    )}
                    style={style}
                    onPointerEnter={() => setPeek(i)}
                    onPointerLeave={() => setPeek((p) => (p === i ? null : p))}
                    data-demo={i === model.peekAt ? "peek" : undefined}
                  />
                ))}
              </div>
              {done
                ? model.clusters.map((c, k) => (
                    <button
                      key={k}
                      type="button"
                      className={cx(
                        styles.label,
                        tones[k],
                        c.align === "right" && styles.labelRight,
                        c.align === "left" && styles.labelLeft,
                        sel === k && styles.labelOn,
                        sel !== null && sel !== k && styles.labelOff,
                      )}
                      style={{ left: `${c.lx}%`, top: `${c.ly}%`, "--i": k }}
                      onClick={() => setSel(k)}
                      data-demo={`topic-${k}`}
                    >
                      <i className={styles.swatch} />
                      <Words t={t} words={c.words} short />
                      <span className={styles.labelNum}>{c.n}</span>
                    </button>
                  ))
                : null}
              {peek !== null ? peekCard(peek) : null}
            </div>
            <div
              className={cx(styles.drop, load !== "empty" && load !== "upload" && styles.dropOut)}
              inert={load !== "empty" && load !== "upload"}
            >
              <span className={styles.dropIcon} aria-hidden="true">
                <Glyph name="upload" stroke={2} />
              </span>
              <span className={styles.dropText}>{t.drop}</span>
              <button
                type="button"
                className={styles.choose}
                onClick={upload}
                disabled={load !== "empty"}
                data-demo="upload"
              >
                {t.choose}
              </button>
            </div>
          </div>
          <div className={cx(styles.side, load === "empty" && styles.still)}>
            {!ready ? filesView : sel === null ? overview : detail(sel)}
          </div>
        </div>
      </Browser>
    </Stage>
  );
}
