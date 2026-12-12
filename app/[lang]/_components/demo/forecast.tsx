"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import {
  AHEAD,
  HISTORY,
  NEW,
  TODAY,
  breakdown,
  dateOf,
  partsSeries,
  isHolidayDate,
  productIds,
  stateAt,
  storeIds,
  type CauseId,
  type Series,
  type Split,
} from "./forecast-data";
import { Glyph } from "./glyph";
import { Stage, useClock, type Script } from "./stage";
import styles from "./forecast.module.css";

const text = byLanguage(
  {
    caption: "画面と数値はイメージです",
    address: "需要予測",
    title: "需要予測",
    scope: "6店舗 × 8商品 × 7日",
    updated: (today: boolean) => `更新：${today ? "今日" : "昨日"}`,
    updating: "更新中",
    run: "予測を更新",
    heat: "7日間の予測",
    storePick: "店舗",
    dayHead: (iso: string) => {
      const d = new Date(`${iso}T00:00:00Z`);
      return [isHolidayDate(iso) ? "祝" : "日月火水木金土"[d.getUTCDay()], String(d.getUTCDate())] as const;
    },
    dayName: (k: number, iso: string) => {
      const d = new Date(`${iso}T00:00:00Z`);
      const wd = "日月火水木金土"[d.getUTCDay()] + (isHolidayDate(iso) ? "・祝" : "");
      return k === 0 ? "明日" : `${d.getUTCDate()}日（${wd}）`;
    },
    parts: (day: string) => `${day}の内訳`,
    partNames: ["ベース", "週の周期", "年の周期", "祝日", "イベント"],
    up: "増やす",
    down: "減らす",
    partsChart: (day: string) =>
      `予測を、ベースの推移と、週と年の周期・祝日・イベントの効果に分けた折れ線と棒。選んだ日は${day}`,
    low: "少",
    high: "多",
    store: (s: string) => `店舗${s}`,
    product: (p: string) => `商品${p}`,
    cellLabel: (p: string, day: string, v: number) => `商品${p}・${day}：${v}`,
    pair: (s: string, p: string) => `店舗${s} ・ 商品${p}`,
    tabs: ["予測", "内訳", "誤差の要因", "API"],
    views: "表示",
    actual: "実績",
    forecast: "予測",
    band: "予測の幅",
    before: "改善前",
    after: "改善後",
    start: "4週前",
    today: "今日",
    end: "7日後",
    range: "P10〜P90",
    span: (a: number, b: number) => `${a}〜${b}`,
    week: "7日の合計",
    breakdown: "誤差の内訳",
    causes: ["新商品", "イベントの日", "欠品"],
    other: "その他",
    flags: ["発売", "イベント", "欠品"],
    caller: "発注のシステム",
    api: "予測の API",
    send: "送信",
    response: "レスポンス",
    chart: (pair: string) => `${pair}の実績と予測の折れ線`,
  },
  {
    en: {
      caption: "Screens and figures are illustrative",
      address: "Demand forecast",
      title: "Demand forecast",
      scope: "6 stores × 8 products × 7 days",
      updated: (today: boolean) => `Updated ${today ? "today" : "yesterday"}`,
      updating: "Updating",
      run: "Update",
      heat: "Next 7 days",
      storePick: "Store",
      dayHead: (iso: string) => {
        const d = new Date(`${iso}T00:00:00Z`);
        const wd = isHolidayDate(iso) ? "Hol" : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()];
        return [wd, String(d.getUTCDate())] as const;
      },
      dayName: (k: number, iso: string) => {
        const d = new Date(`${iso}T00:00:00Z`);
        const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()];
        return k === 0 ? "Tomorrow" : `${wd} ${d.getUTCDate()}${isHolidayDate(iso) ? " (holiday)" : ""}`;
      },
      parts: (day: string) => `Breakdown, ${day}`,
      partNames: ["Base", "Weekly", "Yearly", "Holiday", "Event"],
      up: "Adds",
      down: "Subtracts",
      partsChart: (day: string) =>
        `Forecast split into the base trend and weekly, yearly, holiday and event effects. Selected day: ${day}`,
      low: "Low",
      high: "High",
      store: (s: string) => `Store ${s}`,
      product: (p: string) => `Product ${p}`,
      cellLabel: (p: string, day: string, v: number) => `Product ${p}, ${day}: ${v}`,
      pair: (s: string, p: string) => `Store ${s} · Product ${p}`,
      tabs: ["Forecast", "Breakdown", "Error causes", "API"],
      views: "View",
      actual: "Actual",
      forecast: "Forecast",
      band: "Range",
      before: "Before",
      after: "After",
      start: "4 weeks ago",
      today: "Today",
      end: "+7 days",
      range: "P10–P90",
      span: (a: number, b: number) => `${a}–${b}`,
      week: "Next 7 days",
      breakdown: "Error breakdown",
      causes: ["New items", "Events", "Stockouts"],
      other: "Other",
      flags: ["Launch", "Event", "Stockout"],
      caller: "Ordering system",
      api: "Forecast API",
      send: "Send",
      response: "Response",
      chart: (pair: string) => `Line chart of actual and forecast for ${pair}`,
    },
  },
);

type Text = (typeof text)["ja"];

const heatPool = [stateAt(TODAY - 1), stateAt(TODAY)].flatMap((st) => st.cells.flat().flatMap((x) => x.p50));
const heatLo = Math.min(...heatPool);
const heatHi = Math.max(...heatPool);
const mixOf = (v: number) => Math.sqrt(Math.min(1, Math.max(0, (v - heatLo) / (heatHi - heatLo))));
const heat = ["#eef3fa", "#dbe6f4", "#c2d4ec", "#9fbbe0", "#6f95cc", "#3f6db0", "#2a5596", "#1b3f75"];
const stepOf = (v: number) => Math.min(heat.length - 1, Math.floor(mixOf(v) * heat.length));

type Cell = readonly [number, number];

const toneOf = [styles.toneNew, styles.toneEvent, styles.toneStock, styles.toneOther];

function ranges(days: number[]) {
  const out: [number, number][] = [];
  for (const d of days) {
    const last = out.at(-1);
    if (last && d === last[1] + 1) last[1] = d;
    else out.push([d, d]);
  }
  return out;
}

function niceMax(v: number) {
  const unit = v > 120 ? 40 : v > 60 ? 20 : 10;
  return Math.ceil(v / unit) * unit;
}

const textWidth = (label: string, px: number) => {
  let units = 0;
  for (const ch of label) units += ch.charCodeAt(0) > 255 ? 1 : 0.56;
  return units * px;
};

function useSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 440, h: 170, rem: 16 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setSize({
        w: Math.max(220, Math.round(entry.contentRect.width)),
        h: Math.max(120, Math.round(entry.contentRect.height)),
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16,
      }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

function Roll({ value }: { value: string | number }) {
  return (
    <span key={value} className={styles.roll}>
      {value}
    </span>
  );
}

function Segmented({
  items,
  value,
  onPick,
  demo,
  label,
  disabled,
  className,
}: {
  items: string[];
  value: number;
  onPick: (k: number) => void;
  demo: string[];
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const b = el.querySelectorAll("button")[value];
      if (b) setPill({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [value, items]);
  return (
    <span ref={box} className={cx(styles.seg, disabled && styles.segOff, className)} role="group" aria-label={label}>
      <span
        className={cx(styles.segPill, pill && styles.segPillOn)}
        style={
          pill ? { "--x": `${pill.x}px`, "--y": `${pill.y}px`, "--w": `${pill.w}px`, "--h": `${pill.h}px` } : undefined
        }
        aria-hidden="true"
      />
      {items.map((item, k) => (
        <button
          key={item}
          type="button"
          className={cx(k === value && styles.segOn)}
          onClick={() => onPick(k)}
          aria-pressed={k === value}
          disabled={disabled}
          data-demo={demo[k]}
        >
          {item}
        </button>
      ))}
    </span>
  );
}

function line(values: (number | null)[], x: (i: number) => number, y: (v: number) => number) {
  let d = "";
  let pen = false;
  values.forEach((v, i) => {
    if (v === null) {
      pen = false;
      return;
    }
    d += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
    pen = true;
  });
  return d;
}

function Chart({
  s,
  mode,
  cause,
  after,
  label,
  t,
  id,
  at = 0,
}: {
  at?: number;
  s: Series;
  mode: "forecast" | "error";
  cause: CauseId | null;
  after: boolean;
  label: string;
  t: Text;
  id: string;
}) {
  const [box, { w, h, rem }] = useSize();
  const forecast = mode === "forecast";
  const n = forecast ? HISTORY + AHEAD : HISTORY;
  const small = 0.625 * rem;
  const tw = (label: string) => textWidth(label, small);
  const pad = {
    l: Math.max(28, Math.ceil(tw("000")) + 10),
    r: forecast ? Math.max(30, Math.ceil(tw("P90")) + 8) : 8,
    t: forecast ? 14 : Math.max(24, Math.ceil(small * 1.6) + 6),
    b: Math.max(22, Math.ceil(small * 1.2) + 10),
  };
  const pool = (forecast ? [...s.actual, ...s.p90] : [...s.actual, ...s.before, ...s.after]).filter(
    (v): v is number => v !== null,
  );
  const max = niceMax(Math.max(...pool) * 1.1);
  const step = (w - pad.l - pad.r) / (n - 1);
  const x = (i: number) => pad.l + i * step;
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const last = HISTORY - 1;
  const top = pad.t - 6;
  const bottom = h - pad.b;
  const ticks = [0, max / 2, max];
  const fits = (left: number, right: number) => left + 4 < right;

  const grid = ticks.map((v) => (
    <g key={v}>
      <line x1={pad.l} x2={w - pad.r + (forecast ? 6 : 0)} y1={y(v)} y2={y(v)} className={styles.grid} />
      <text x={pad.l - 7} y={y(v) + 3} className={styles.tick} textAnchor="end">
        {v}
      </text>
    </g>
  ));

  let body;
  if (forecast) {
    const a = s.actual[last] ?? s.p50[0];
    const ahead = (k: number) => x(HISTORY + k);
    const band =
      `M${x(last)} ${y(a)}` +
      s.p90.map((v, k) => `L${ahead(k)} ${y(v)}`).join("") +
      s.p10
        .map((v, k) => [k, v] as const)
        .reverse()
        .map(([k, v]) => `L${ahead(k)} ${y(v)}`)
        .join("") +
      "Z";
    const mid = `M${x(last)} ${y(a)}` + s.p50.map((v, k) => `L${ahead(k)} ${y(v)}`).join("");
    const cx0 = ahead(at);
    const cy0 = y(s.p50[at]);
    const big = 0.6875 * rem;
    const cw = Math.max(34, Math.ceil(textWidth(String(s.p50[at]), big)) + 14);
    const ch = Math.max(18, Math.ceil(big * 1.5));
    const calloutY = Math.max(2, y(s.p90[at]) - ch - 6);
    const showToday = fits(x(last), ahead(AHEAD - 1) - tw(t.end));
    const showStart = fits(x(0) + tw(t.start), showToday ? x(last) - tw(t.today) : ahead(AHEAD - 1) - tw(t.end));
    let hiY = y(s.p90[AHEAD - 1]) + 3;
    let loY = y(s.p10[AHEAD - 1]) + 3;
    if (loY - hiY < small + 1) {
      const mid = (loY + hiY) / 2;
      hiY = mid - (small + 1) / 2;
      loY = mid + (small + 1) / 2;
    }
    body = (
      <>
        <rect
          x={x(last) + step / 2}
          y={top}
          width={w - pad.r + 6 - x(last) - step / 2}
          height={bottom - top}
          className={styles.future}
        />
        {grid}
        <line x1={x(last)} x2={x(last)} y1={top} y2={bottom} className={styles.todayLine} />
        <path d={band} className={styles.band} />
        <path d={line(s.actual, x, y)} className={styles.actual} pathLength={1} />
        <path d={mid} className={styles.mid} />
        <circle cx={cx0} cy={cy0} r="4.5" className={styles.dot} />
        <g className={styles.callout}>
          <rect x={cx0 - cw / 2} y={calloutY} width={cw} height={ch} rx="5" />
          <text x={cx0} y={calloutY + ch / 2 + big * 0.36} textAnchor="middle">
            {s.p50[at]}
          </text>
        </g>
        <text x={ahead(AHEAD - 1) + 5} y={hiY} className={styles.edge}>
          P90
        </text>
        <text x={ahead(AHEAD - 1) + 5} y={loY} className={styles.edge}>
          P10
        </text>
        {showStart ? (
          <text x={x(0)} y={h - 5} className={styles.tick}>
            {t.start}
          </text>
        ) : null}
        {showToday ? (
          <text x={x(last)} y={h - 5} className={styles.tick} textAnchor="end">
            {t.today}
          </text>
        ) : null}
        <text x={ahead(AHEAD - 1)} y={h - 5} className={cx(styles.tick, styles.tickAccent)} textAnchor="end">
          {t.end}
        </text>
      </>
    );
  } else {
    const c = cause === null ? null : { marks: s.marks[cause], impact: s.impact[cause] };
    const used = after && c ? s.after : s.before;
    body = (
      <>
        {c
          ? ranges(c.marks).map(([from, to], k) => (
              <g key={from} className={cx(styles.mark, toneOf[cause!])}>
                <rect x={x(from) - step / 2} y={top} width={x(to) - x(from) + step} height={bottom - top} />
                <g className={styles.flag} style={{ "--k": k }}>
                  <rect
                    x={x(from) - step / 2}
                    y={3}
                    width={Math.ceil(textWidth(t.flags[cause!], small)) + 12}
                    height={Math.max(16, Math.ceil(small * 1.6))}
                    rx="4"
                  />
                  <text x={x(from) - step / 2 + 6} y={3 + Math.max(16, Math.ceil(small * 1.6)) / 2 + small * 0.36}>
                    {t.flags[cause!]}
                  </text>
                </g>
              </g>
            ))
          : null}
        {grid}
        <path d={line(s.before, x, y)} className={cx(styles.before, after && c && styles.faded)} />
        <path d={line(s.actual, x, y)} className={styles.actual} pathLength={1} />
        {after && c ? <path key="after" d={line(s.after, x, y)} className={styles.afterLine} pathLength={1} /> : null}
        {c
          ? c.impact.map((i) => {
              const av = s.actual[i];
              const fv = used[i];
              if (av === null || fv === null) return null;
              const y0 = y(Math.max(av, fv));
              const hh = Math.max(2, y(Math.min(av, fv)) - y0);
              return (
                <rect
                  key={i}
                  x={x(i) - 1.75}
                  width="3.5"
                  rx="1.75"
                  y={y0}
                  height={hh}
                  style={{ y: y0, height: hh }}
                  className={cx(styles.gap, toneOf[cause!])}
                />
              );
            })
          : null}
        {fits(x(0) + tw(t.start), x(last) - tw(t.today)) ? (
          <text x={x(0)} y={h - 5} className={styles.tick}>
            {t.start}
          </text>
        ) : null}
        <text x={x(last)} y={h - 5} className={styles.tick} textAnchor="end">
          {t.today}
        </text>
      </>
    );
  }

  return (
    <div ref={box} className={styles.chartBox}>
      <svg viewBox={`0 0 ${w} ${h}`} className={styles.chart} role="img" aria-label={label}>
        <g key={id}>{body}</g>
      </svg>
    </div>
  );
}

function Parts({
  rows,
  at,
  values,
  names,
  label,
  t,
  id,
}: {
  rows: (Split | null)[];
  at: number;
  values: { base: number; steps: number[] };
  names: string[];
  label: string;
  t: Text;
  id: string;
}) {
  const [box, { w, h, rem }] = useSize();
  const small = 0.625 * rem;
  const tw = (s: string) => textWidth(s, small);
  const n = HISTORY + AHEAD;
  const pad = {
    l: Math.ceil(Math.max(...names.map(tw))) + 12,
    r: Math.max(34, Math.ceil(tw("+00")) + 14),
    t: 2,
    b: Math.max(22, Math.ceil(small * 1.2) + 10),
  };
  const step = (w - pad.l - pad.r) / (n - 1);
  const x = (i: number) => pad.l + i * step;
  const inner = h - pad.t - pad.b;
  const gap = 6;
  const baseH = inner * 0.3;
  const stripH = (inner - baseH - gap * 4) / 4;
  const last = HISTORY - 1;
  const sel = HISTORY + at;
  const totals = rows.flatMap((r) => (r ? [r.total, r.base] : []));
  const top = niceMax(Math.max(...totals) * 1.08);
  const yb = (v: number) => pad.t + (1 - v / top) * baseH;
  const peak = [0, 1, 2, 3].map((k) => Math.max(0, ...rows.flatMap((r) => (r ? [Math.abs(r.parts[k])] : []))));
  const scale = peak.map((v) => Math.max(v, Math.max(1, ...peak) * 0.25));
  const bw = Math.max(2, step * 0.55);
  const pathOf = (pick: (r: Split) => number, from: number, to: number) => {
    let d = "";
    let pen = false;
    for (let i = from; i <= to; i++) {
      const r = rows[i];
      if (!r) {
        pen = false;
        continue;
      }
      d += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${yb(pick(r)).toFixed(1)}`;
      pen = true;
    }
    return d;
  };
  const strips = [0, 1, 2, 3].map((k) => {
    const y0 = pad.t + baseH + gap + k * (stripH + gap);
    return { k, y0, mid: y0 + stripH / 2, half: stripH / 2 - 1 };
  });
  const sign = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "±0");
  return (
    <div ref={box} className={styles.chartBox}>
      <svg viewBox={`0 0 ${w} ${h}`} className={styles.chart} role="img" aria-label={label}>
        <g key={id}>
          <rect
            x={x(last) + step / 2}
            y={pad.t}
            width={w - pad.r - x(last) - step / 2 + 2}
            height={inner}
            className={styles.future}
          />
          <line x1={pad.l} x2={w - pad.r} y1={yb(0)} y2={yb(0)} className={styles.grid} />
          <path d={pathOf((r) => r.total, 0, n - 1)} className={styles.ptTotal} />
          <path d={pathOf((r) => r.base, 0, last)} className={styles.ptBase} />
          <path d={pathOf((r) => r.base, last, n - 1)} className={cx(styles.ptBase, styles.ptAhead)} />
          <text x={0} y={pad.t + baseH / 2 + small * 0.36} className={styles.ptName}>
            {names[0]}
          </text>
          <text x={w - pad.r + 7} y={yb(rows[sel]?.base ?? 0) + small * 0.36} className={styles.ptValue}>
            {values.base}
          </text>
          {strips.map(({ k, mid, half }) => (
            <g key={k}>
              <line x1={pad.l} x2={w - pad.r} y1={mid} y2={mid} className={styles.grid} />
              {rows.map((r, i) => {
                if (!r) return null;
                const v = r.parts[k];
                const hh = (Math.abs(v) / scale[k]) * half;
                if (hh < 0.4) return null;
                return (
                  <rect
                    key={i}
                    x={x(i) - bw / 2}
                    y={v >= 0 ? mid - hh : mid}
                    width={bw}
                    height={hh}
                    rx="1"
                    className={cx(styles.ptBar, v < 0 && styles.ptDown, i > last && styles.ptAheadBar)}
                  />
                );
              })}
              <text x={0} y={mid + small * 0.36} className={styles.ptName}>
                {names[k + 1]}
              </text>
              <text
                x={w - pad.r + 7}
                y={mid + small * 0.36}
                className={cx(styles.ptValue, values.steps[k] === 0 && styles.ptZero)}
              >
                {sign(values.steps[k])}
              </text>
            </g>
          ))}
          <line x1={x(last)} x2={x(last)} y1={pad.t} y2={pad.t + inner} className={styles.todayLine} />
          <line x1={x(sel)} x2={x(sel)} y1={pad.t} y2={pad.t + inner} className={styles.ptSel} />
          {rows[sel] ? <circle cx={x(sel)} cy={yb(rows[sel]!.base)} r="3.5" className={styles.dot} /> : null}
          <text x={x(0)} y={h - 5} className={styles.tick}>
            {t.start}
          </text>
          <text x={x(last)} y={h - 5} className={styles.tick} textAnchor="end">
            {t.today}
          </text>
          <text x={x(n - 1)} y={h - 5} className={cx(styles.tick, styles.tickAccent)} textAnchor="end">
            {t.end}
          </text>
        </g>
      </svg>
    </div>
  );
}

type Tok = [string, "p" | "k" | "s" | "n"];

function json(store: string, item: string, date: string, s: Series, k: number): Tok[][] {
  const field = (key: string, value: Tok): Tok[] => [[`  "${key}"`, "k"], [": ", "p"], value, [",", "p"]];
  return [
    [["{", "p"]],
    field("store", [`"${store}"`, "s"]),
    field("item", [`"${item}"`, "s"]),
    field("date", [`"${date}"`, "s"]),
    [
      ['  "forecast"', "k"],
      [": { ", "p"],
      ['"p10"', "k"],
      [": ", "p"],
      [String(s.p10[k]), "n"],
      [", ", "p"],
      ['"p50"', "k"],
      [": ", "p"],
      [String(s.p50[k]), "n"],
      [", ", "p"],
      ['"p90"', "k"],
      [": ", "p"],
      [String(s.p90[k]), "n"],
      [" }", "p"],
    ],
    [["}", "p"]],
  ];
}

const tokClass = { p: styles.p, k: styles.k, s: styles.s, n: styles.n };

const railIcons = ["chart", "table", "database", "doc"] as const;

export function ForecastDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const [phase, setPhase] = useState<"idle" | "busy" | "done">("idle");
  const [runs, setRuns] = useState(0);
  const [day, setDay] = useState(TODAY - 1);
  const [wave, setWave] = useState(-1);
  const [cell, setCell] = useState<Cell>([0, 0]);
  const [store, setStore] = useState(0);
  const [menu, setMenu] = useState(false);
  const [tab, setTab] = useState(0);
  const [after, setAfter] = useState(false);
  const [call, setCall] = useState<"idle" | "busy" | "done">("idle");
  const [callId, setCallId] = useState(0);
  const timer = useClock();
  const { later, clear } = timer;

  const run = useCallback(() => {
    clear();
    setRuns((n) => n + 1);
    setDay((d) => d + 1);
    setPhase("busy");
    setWave(-1);
    setCall("idle");
    for (let k = 0; k <= 13; k++) later(260 + k * 80, () => setWave(k));
    later(260 + 14 * 80 + 380, () => setPhase("done"));
  }, [clear, later]);

  const pick = (c: number, k: number) => {
    setCell([c, k]);
    setAfter(false);
    setCall("idle");
  };

  const pickStore = (i: number) => {
    setStore(i);
    setMenu(false);
    setAfter(false);
    setCall("idle");
  };

  const pickWorst = ([i, c]: [number, number]) => {
    setStore(i);
    setCell([c, 0]);
    setAfter(false);
    setCall("idle");
  };

  const send = () => {
    setCallId((n) => n + 1);
    setCall("busy");
    later(800, () => setCall("done"));
  };

  const reset = useCallback(() => {
    clear();
    setPhase("idle");
    setRuns(0);
    setDay(TODAY - 1);
    setWave(-1);
    setCell([0, 0]);
    setStore(0);
    setMenu(false);
    setTab(0);
    setAfter(false);
    setCall("idle");
  }, [clear]);

  const script = useCallback(async (s: Script) => {
    await s.wait(700);
    await s.tap("store");
    await s.wait(650);
    await s.tap("store-2");
    await s.wait(1500);
    await s.tap("run");
    await s.wait(1900);
    await s.tap("cell-1-4");
    await s.wait(2200);
    await s.tap("tab-1");
    await s.wait(3000);
    await s.tap("tab-2");
    await s.wait(2300);
    await s.tap("after");
    await s.wait(2600);
    await s.tap("tab-3");
    await s.wait(800);
    await s.tap("send");
    await s.wait(3200);
  }, []);

  const [c, k] = cell;
  const r = store;
  const busy = phase === "busy";
  const view = stateAt(busy ? day - 1 : day);
  const s = view.cells[r][c];
  const days = Array.from({ length: AHEAD }, (_, j) => dateOf(view.day + j + 1));
  const cause = s.cause;
  const pair = t.pair(storeIds[r], productIds[c]);
  const reached = (i: number, j: number) => runs > 0 && wave >= i + j;
  const sum = s.p50.reduce((a, b) => a + b, 0);

  return (
    <Stage lang={lang} caption={t.caption} clock={timer} script={script} reset={reset}>
      <Browser address={t.address} className={styles.window}>
        <div className={styles.shell}>
          <span className={styles.rail} aria-hidden="true">
            <span className={styles.logo}>
              <Glyph name="bolt" stroke={2} />
            </span>
            {railIcons.map((name, k) => (
              <span key={name} className={cx(styles.railIcon, k === 0 && styles.railOn)}>
                <Glyph name={name} />
              </span>
            ))}
          </span>
          <div className={styles.main}>
            <div className={styles.bar}>
              <span className={styles.title}>
                <Glyph name="chart" className={styles.titleIcon} />
                {t.title}
              </span>
              <span className={styles.pick}>
                <button
                  type="button"
                  className={cx(styles.picker, menu && styles.pickerOn)}
                  onClick={() => setMenu((m) => !m)}
                  aria-expanded={menu}
                  aria-label={t.storePick}
                  data-demo="store"
                >
                  <Roll value={t.store(storeIds[r])} />
                  <Glyph name="down" stroke={2.2} className={styles.pickerCaret} />
                </button>
                {menu ? (
                  <span className={styles.menu} role="listbox" aria-label={t.storePick}>
                    {storeIds.map((sid, i) => (
                      <button
                        key={sid}
                        type="button"
                        role="option"
                        aria-selected={i === r}
                        className={cx(styles.option, i === r && styles.optionOn)}
                        onClick={() => pickStore(i)}
                        data-demo={`store-${i}`}
                      >
                        {t.store(sid)}
                        {i === r ? <Glyph name="check" stroke={2.4} /> : null}
                      </button>
                    ))}
                  </span>
                ) : null}
              </span>
              <span className={styles.scope}>{t.scope}</span>
              <span className={styles.status}>
                <i className={cx(styles.dot, phase === "busy" && styles.dotBusy, phase === "done" && styles.dotOk)} />
                <span className={styles.statusText}>
                  <Roll value={phase === "busy" ? t.updating : t.updated(runs > 0)} />
                </span>
              </span>
              <button type="button" className={styles.run} onClick={run} disabled={phase === "busy"} data-demo="run">
                {phase === "busy" ? (
                  <span className={styles.spin} aria-hidden="true" />
                ) : (
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M13.2 6.4A5.4 5.4 0 0 0 3.3 5M2.8 9.6a5.4 5.4 0 0 0 9.9 1.4M3 2.4V5.3h2.9M13 13.6v-2.9h-2.9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                {t.run}
              </button>
            </div>

            <div className={styles.body}>
              <section className={cx(styles.card, styles.heatCard)}>
                <div className={styles.cardHead}>
                  <b>{t.heat}</b>
                  <span className={styles.keys} aria-hidden="true">
                    <span className={cx(styles.newKey, !view.fresh && styles.keyOff)}>
                      <i />
                      {t.causes[0]}
                    </span>
                    <span className={styles.scale}>
                      {t.low}
                      <i />
                      {t.high}
                    </span>
                  </span>
                </div>
                <div className={styles.heat}>
                  <span />
                  {days.map((iso, j) => {
                    const [wd, dd] = t.dayHead(iso);
                    return (
                      <span
                        key={iso}
                        className={cx(
                          styles.colHead,
                          j === k && styles.headOn,
                          isHolidayDate(iso) && styles.colHoliday,
                        )}
                      >
                        <small>{wd}</small>
                        {dd}
                      </span>
                    );
                  })}
                  {productIds.map((pid, i) => {
                    const own = view.cells[r][i];
                    return [
                      <span
                        key={pid}
                        className={cx(
                          styles.rowHead,
                          i === c && styles.headOn,
                          i === NEW && view.fresh && styles.rowNew,
                        )}
                      >
                        {t.product(pid)}
                        {tab === 2 && own.cause !== null ? (
                          <i className={cx(styles.causeDot, styles.rowCause, toneOf[own.cause])} />
                        ) : null}
                      </span>,
                      ...days.map((iso, j) => {
                        const now = reached(i, j);
                        const x = stateAt(busy && !now ? day - 1 : day).cells[r][i];
                        const v = x.p50[j];
                        const step = stepOf(v);
                        return (
                          <button
                            key={`${pid}${j}-${r}-${runs}-${now ? 1 : 0}`}
                            type="button"
                            className={cx(
                              styles.cell,
                              step >= 5 && styles.cellDark,
                              i === c && j === k && styles.cellOn,
                              now && styles.flash,
                            )}
                            style={{ "--heat": heat[step] }}
                            onClick={() => pick(i, j)}
                            aria-label={t.cellLabel(pid, t.dayName(j, iso), v)}
                            aria-pressed={i === c && j === k}
                            data-demo={`cell-${i}-${j}`}
                          >
                            {v}
                          </button>
                        );
                      }),
                    ];
                  })}
                  {phase === "busy" ? <span key={runs} className={styles.sweep} aria-hidden="true" /> : null}
                </div>
              </section>

              <section className={cx(styles.card, styles.detail)}>
                <div className={styles.detailHead}>
                  <span className={styles.detailTitle}>
                    <Roll value={pair} />
                  </span>
                  <Segmented
                    items={t.tabs}
                    value={tab}
                    onPick={setTab}
                    demo={["tab-0", "tab-1", "tab-2", "tab-3"]}
                    label={t.views}
                    className={styles.tabs}
                  />
                </div>

                {tab === 0 ? (
                  <div className={styles.panel} key="forecast">
                    <span className={styles.legend}>
                      <span>
                        <i className={styles.lgActual} />
                        {t.actual}
                      </span>
                      <span>
                        <i className={styles.lgMid} />
                        {t.forecast}
                      </span>
                      <span>
                        <i className={styles.lgBand} />
                        {t.band}
                      </span>
                    </span>
                    <Chart
                      s={s}
                      mode="forecast"
                      cause={cause}
                      after={false}
                      label={t.chart(pair)}
                      t={t}
                      id={`${r}-${c}-f`}
                      at={k}
                    />
                    <span className={styles.stats}>
                      <span className={styles.stat}>
                        <small>
                          <Roll value={t.dayName(k, days[k])} />
                        </small>
                        <b>
                          <Roll value={s.p50[k]} />
                        </b>
                      </span>
                      <span className={styles.stat}>
                        <small>{t.range}</small>
                        <b>
                          <Roll value={t.span(s.p10[k], s.p90[k])} />
                        </b>
                      </span>
                      <span className={styles.stat}>
                        <small>{t.week}</small>
                        <b>
                          <Roll value={sum} />
                        </b>
                      </span>
                    </span>
                  </div>
                ) : null}

                {tab === 1 ? (
                  <div className={styles.panel} key="parts">
                    <span className={styles.legend}>
                      <b className={styles.partsTitle}>
                        <Roll value={t.parts(t.dayName(k, days[k]))} />
                      </b>
                      <span>
                        <i className={styles.lgBase} />
                        {t.partNames[0]}
                      </span>
                      <span>
                        <i className={styles.lgTotal} />
                        {t.forecast}
                      </span>
                    </span>
                    <Parts
                      rows={partsSeries(r, c, view.day, s.p50)}
                      at={k}
                      values={breakdown(r, c, view.day, k, s.p50[k])}
                      names={t.partNames}
                      label={t.partsChart(t.dayName(k, days[k]))}
                      t={t}
                      id={`${r}-${c}-${k}-p`}
                    />
                  </div>
                ) : null}

                {tab === 2 ? (
                  <div className={styles.panel} key="error">
                    <span className={styles.legend}>
                      <span>
                        <i className={styles.lgActual} />
                        {t.actual}
                      </span>
                      <span>
                        <i className={styles.lgBefore} />
                        {t.before}
                      </span>
                      {after && cause !== null ? (
                        <span className={styles.lgIn}>
                          <i className={styles.lgAfter} />
                          {t.after}
                        </span>
                      ) : null}
                    </span>
                    <Chart
                      s={s}
                      mode="error"
                      cause={cause}
                      after={after}
                      label={t.chart(pair)}
                      t={t}
                      id={`${r}-${c}-e`}
                    />
                    <div className={styles.causes}>
                      <span className={styles.causeTop}>
                        <small>{t.breakdown}</small>
                        <span className={styles.stack} aria-hidden="true">
                          {view.shares.map((v, q) => (
                            <i
                              key={q}
                              className={cx(toneOf[q], cause !== null && cause !== q && styles.stackDim)}
                              style={{ flexGrow: v }}
                            />
                          ))}
                        </span>
                      </span>
                      <span className={styles.causeRow}>
                        <span className={styles.causeList}>
                          {t.causes.map((name, q) => (
                            <button
                              key={name}
                              type="button"
                              className={cx(styles.cause, toneOf[q], cause === q && styles.causeOn)}
                              onClick={() => pickWorst(view.worst[q])}
                              aria-pressed={cause === q}
                              data-demo={`cause-${q}`}
                            >
                              <i />
                              {name}
                            </button>
                          ))}
                          <span className={cx(styles.cause, styles.causeStatic, styles.toneOther)}>
                            <i />
                            {t.other}
                          </span>
                        </span>
                        <Segmented
                          items={[t.before, t.after]}
                          value={after ? 1 : 0}
                          onPick={(k) => setAfter(k === 1)}
                          demo={["before", "after"]}
                          label={t.breakdown}
                          disabled={cause === null}
                          className={styles.compare}
                        />
                      </span>
                    </div>
                  </div>
                ) : null}

                {tab === 3 ? (
                  <div className={styles.panel} key="api">
                    <span className={styles.flow}>
                      <span className={styles.peer}>
                        <Glyph name="doc" />
                        <b>{t.caller}</b>
                      </span>
                      <span
                        className={cx(
                          styles.wire,
                          call === "busy" && styles.wireBusy,
                          call === "done" && styles.wireDone,
                        )}
                        aria-hidden="true"
                      >
                        {call === "busy" ? <i key={callId} /> : null}
                      </span>
                      <span className={cx(styles.peer, styles.peerApi)}>
                        <Glyph name="bolt" />
                        <span>
                          <b>{t.api}</b>
                          <small>AWS Lambda ・ Python</small>
                        </span>
                      </span>
                    </span>
                    <span className={styles.request}>
                      <span className={styles.method}>GET</span>
                      <code className={styles.path}>
                        <span>/forecast</span>
                        <wbr />
                        <span>
                          ?store=<b>{storeIds[r]}</b>
                        </span>
                        <wbr />
                        <span>
                          &amp;item=<b>{productIds[c]}</b>
                        </span>
                      </code>
                      <button
                        type="button"
                        className={styles.send}
                        onClick={send}
                        disabled={call === "busy"}
                        data-demo="send"
                      >
                        <Glyph name="send" stroke={2.2} />
                        {t.send}
                      </button>
                    </span>
                    <div className={styles.response}>
                      <span className={styles.responseHead}>
                        {t.response}
                        {call === "done" ? <span className={styles.ok}>200 OK</span> : null}
                      </span>
                      {call === "done" ? (
                        <pre className={styles.code} key={callId}>
                          {json(storeIds[r], productIds[c], days[k], s, k).map((toks, i) => (
                            <span key={i} className={styles.line} style={{ "--i": i }}>
                              {toks.map(([v, kind], j) => (
                                <span key={j} className={tokClass[kind]}>
                                  {v}
                                </span>
                              ))}
                            </span>
                          ))}
                        </pre>
                      ) : (
                        <span className={cx(styles.code, call === "busy" && styles.loading)} aria-hidden="true">
                          {[46, 70, 58, 64, 40].map((wv, i) => (
                            <i key={i} style={{ "--w": `${wv}%` }} />
                          ))}
                        </span>
                      )}
                    </div>
                  </div>
                ) : null}
              </section>
            </div>
          </div>
        </div>
      </Browser>
    </Stage>
  );
}
