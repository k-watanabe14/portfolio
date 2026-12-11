"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Tablet } from "./devices";
import { smooth } from "./forecast-model";
import { Glyph } from "./glyph";
import { Stage, type Script } from "./stage";
import styles from "./order.module.css";

const text = byLanguage(
  {
    caption: "画面と数値はイメージです",
    title: "発注",
    store: "店舗A",
    when: "明日の納品分",
    progress: (n: number, total: number) => `確定 ${n}／${total}`,
    send: "発注を送信",
    sent: (n: number) => `${n}品目の発注を送信しました`,
    product: "商品",
    trend: "推移",
    forecast: "予測",
    stock: "在庫",
    recommended: "推奨",
    order: "発注",
    actual: "実績",
    today: "今日",
    tomorrow: "明日",
    demand: "予測の需要",
    minusStock: "− 在庫",
    plusSafety: "＋ 安全在庫",
    equals: "＝ 推奨",
    quantity: "発注数",
    asIs: "推奨どおり",
    diff: (n: number) => `推奨 ${n > 0 ? "+" : "−"}${Math.abs(n)}`,
    confirm: "この数で確定",
    more: "増やす",
    less: "減らす",
    names: ["商品A", "商品B", "商品C", "商品D", "商品E", "商品F", "商品G", "商品H"],
  },
  {
    en: {
      caption: "Screens and figures are illustrative",
      title: "Ordering",
      store: "Store A",
      when: "Tomorrow's delivery",
      progress: (n: number, total: number) => `Confirmed ${n} / ${total}`,
      send: "Send order",
      sent: (n: number) => `Order sent for ${n} items`,
      product: "Product",
      trend: "Trend",
      forecast: "Forecast",
      stock: "Stock",
      recommended: "Rec.",
      order: "Order",
      actual: "Actual",
      today: "Today",
      tomorrow: "Tomorrow",
      demand: "Forecast",
      minusStock: "− Stock",
      plusSafety: "+ Safety stock",
      equals: "= Recommended",
      quantity: "Quantity",
      asIs: "As recommended",
      diff: (n: number) => `Rec. ${n > 0 ? "+" : "−"}${Math.abs(n)}`,
      confirm: "Confirm",
      more: "More",
      less: "Less",
      names: ["Product A", "Product B", "Product C", "Product D", "Product E", "Product F", "Product G", "Product H"],
    },
  },
);

type Data = { actual: number[]; stock: number; event?: number[]; stockout?: number[] };
type Item = { actual: number[]; stock: number; next: number; low: number; high: number; safety: number };

const data: Data[] = [
  { actual: [38, 40, 39, 42, 44, 43, 46, 47, 46, 49, 50, 52, 51, 53], stock: 12 },
  { actual: [23, 30, 31, 19, 18, 20, 19, 24, 31, 32, 20, 19, 21, 20], stock: 9 },
  { actual: [70, 74, 68, 72, 108, 76, 71, 69, 73, 75, 70, 72, 78, 80], stock: 30, event: [4] },
  { actual: [9, 14, 8, 12, 15, 7, 11, 13, 10, 16, 9, 12, 14, 11], stock: 6 },
  { actual: [52, 50, 49, 47, 46, 44, 43, 41, 40, 39, 38, 37, 36, 36], stock: 14 },
  { actual: [8, 12, 17, 21, 26, 29, 33, 35, 38, 40, 42, 44, 45, 46], stock: 20 },
  { actual: [16, 15, 17, 16, 16, 15, 16, 17, 16, 15, 16, 17, 16, 15], stock: 4 },
  { actual: [72, 70, 74, 71, 55, 50, 52, 68, 71, 73, 69, 72, 70, 71], stock: 25, stockout: [4, 5, 6] },
];

const settings = { alpha: 0.4, beta: 0.2, gamma: 0.1, phi: 0.95, events: true, stockouts: true };

const items: Item[] = data.map((d) => {
  const days = d.actual.map((y, i) => ({ y, event: d.event?.includes(i), stockout: d.stockout?.includes(i) }));
  const fit = smooth(days, 0, (i) => i % 7, settings);
  const m = fit.ahead(1);
  const { lo, hi } = fit.spread(7);
  const next = Math.round(m);
  const high = Math.round(m * (1 + hi));
  return { actual: d.actual, stock: d.stock, next, low: Math.round(m * (1 - lo)), high, safety: high - next };
});

const recommend = (it: Item, stock: number) => Math.max(0, it.next - stock + it.safety);

function Roll({ value }: { value: string | number }) {
  return (
    <span key={value} className={styles.roll}>
      {value}
    </span>
  );
}

function Spark({ it }: { it: Item }) {
  const all = [...it.actual, it.next];
  const max = Math.max(...all) * 1.15;
  const x = (i: number) => (i / (all.length - 1)) * 72;
  const y = (v: number) => 20 - (v / max) * 18;
  const line = it.actual.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  return (
    <svg viewBox="0 0 72 22" className={styles.spark} aria-hidden="true">
      <path d={line} />
      <path
        d={`M${x(it.actual.length - 1)} ${y(it.actual.at(-1)!)}L${x(all.length - 1)} ${y(it.next)}`}
        className={styles.sparkNext}
      />
      <circle cx={x(all.length - 1)} cy={y(it.next)} r="2" />
    </svg>
  );
}

const textWidth = (label: string, px: number) => {
  let units = 0;
  for (const ch of label) units += ch.charCodeAt(0) > 255 ? 1 : 0.56;
  return units * px;
};

function Chart({ it, t }: { it: Item; t: (typeof text)["ja"] }) {
  const svg = useRef<SVGSVGElement>(null);
  const [{ w, rem }, setSize] = useState({ w: 420, rem: 16 });
  useLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setSize({
        w: Math.max(220, Math.round(entry.contentRect.width)),
        rem: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16,
      }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const small = 0.625 * rem;
  const big = 0.6875 * rem;
  const cw = Math.max(36, Math.ceil(textWidth(String(it.next), big)) + 14);
  const ch = Math.max(20, Math.ceil(big * 1.5));
  const h = Math.round(Math.min(170, Math.max(128, w * 0.36)));
  const pad = {
    l: Math.max(26, Math.ceil(textWidth("000", small)) + 10),
    r: Math.max(50, cw + 14),
    t: 14,
    b: Math.max(22, Math.ceil(small * 1.2) + 10),
  };
  const gap = 44;
  const last = it.actual.length - 1;
  const step = (w - pad.l - pad.r - gap) / last;
  const max = Math.ceil((Math.max(...it.actual, it.high) * 1.2) / 10) * 10;
  const x = (i: number) => (i <= last ? pad.l + i * step : pad.l + last * step + gap);
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const line = it.actual.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const end = last + 1;
  const ticks = [0, max / 2, max];
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${w} ${h}`}
      className={styles.chart}
      role="img"
      aria-label={`${t.actual}・${t.forecast}`}
    >
      {ticks.map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={w - 8} y1={y(v)} y2={y(v)} className={styles.grid} />
          <text x={pad.l - 6} y={y(v) + 3} className={styles.tick} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
      <rect
        x={x(last) + 2}
        y={pad.t - 6}
        width={w - 8 - x(last) - 2}
        height={h - pad.t - pad.b + 6}
        className={styles.future}
      />
      {x(end) - textWidth(t.tomorrow, small) / 2 > x(last) + 4 ? (
        <text x={x(last) - 4} y={h - 6} className={styles.tick} textAnchor="end">
          {t.today}
        </text>
      ) : null}
      <text x={x(end)} y={h - 6} className={cx(styles.tick, styles.tickAccent)} textAnchor="middle">
        {t.tomorrow}
      </text>
      <path
        d={`M${x(last)} ${y(it.actual[last])}L${x(end)} ${y(it.high)}L${x(end)} ${y(it.low)}Z`}
        className={styles.band}
      />
      <path d={line} className={styles.actual} pathLength={1} />
      <path d={`M${x(last)} ${y(it.actual[last])}L${x(end)} ${y(it.next)}`} className={styles.next} />
      <circle cx={x(end)} cy={y(it.next)} r="5" className={styles.dot} />
      <g className={styles.callout}>
        <rect x={x(end) + 9} y={y(it.next) - ch / 2 - 1} width={cw} height={ch} rx="5" />
        <text x={x(end) + 9 + cw / 2} y={y(it.next) - 1 + big * 0.4} textAnchor="middle">
          {it.next}
        </text>
      </g>
    </svg>
  );
}

export function OrderDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const [pick, setPick] = useState(0);
  const [stock, setStock] = useState(() => items.map((it) => it.stock));
  const [qty, setQty] = useState<(number | null)[]>(() => items.map(() => null));
  const [done, setDone] = useState<number[]>([]);
  const [toast, setToast] = useState(0);
  const timer = useRef<number>(undefined);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>(`[data-demo="row-${pick}"]`);
    if (!box || !row || box.scrollHeight <= box.clientHeight) return;
    const top = row.offsetTop - box.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < box.scrollTop + 24) box.scrollTo({ top: Math.max(0, top - 24), behavior: "smooth" });
    else if (bottom > box.scrollTop + box.clientHeight - 32)
      box.scrollTo({ top: bottom - box.clientHeight + 32, behavior: "smooth" });
  }, [pick]);

  const it = items[pick];
  const rec = recommend(it, stock[pick]);
  const amount = qty[pick] ?? rec;
  const max = Math.max(it.next + it.safety, it.next) * 1.05;
  const pct = (v: number) => `${(v / max) * 100}%`;
  const after = Math.max(0, it.next - stock[pick]);

  const setAt = <T,>(list: T[], i: number, v: T) => list.map((x, j) => (j === i ? v : x));
  const changeStock = (d: number) => setStock((s) => setAt(s, pick, Math.max(0, s[pick] + d)));
  const changeQty = (d: number) => setQty((q) => setAt(q, pick, Math.max(0, (q[pick] ?? rec) + d)));
  const confirm = () => {
    setQty((q) => setAt(q, pick, amount));
    setDone((d) => (d.includes(pick) ? d : [...d, pick]));
    const next = items.findIndex((_, i) => i !== pick && !done.includes(i));
    if (next >= 0) setPick(next);
  };
  const send = () => {
    setToast((n) => n + 1);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(0), 2200);
  };

  const reset = useCallback(() => {
    setPick(0);
    setStock(items.map((x) => x.stock));
    setQty(items.map(() => null));
    setDone([]);
    setToast(0);
  }, []);

  const script = useCallback(async (s: Script) => {
    await s.wait(2200);
    await s.tap("confirm");
    await s.wait(1500);
    await s.tap("stock-plus");
    await s.wait(250);
    await s.tap("stock-plus");
    await s.wait(900);
    await s.tap("confirm");
    await s.wait(1500);
    await s.tap("qty-plus");
    await s.wait(700);
    await s.tap("confirm");
    for (let i = 3; i < items.length; i++) {
      await s.wait(950);
      await s.tap("confirm");
    }
    await s.wait(700);
    await s.tap("send");
    await s.wait(2400);
  }, []);

  const diff = amount - rec;

  return (
    <Stage lang={lang} caption={t.caption} script={script} reset={reset}>
      <div className={styles.scene}>
        <Tablet time="16:20" className={styles.device}>
          <div className={styles.app}>
            <div className={styles.top}>
              <span className={styles.title}>
                {t.title}
                <small>
                  {t.store} ・ {t.when}
                </small>
              </span>
              <span className={styles.progress}>
                <span className={styles.meter}>
                  <i style={{ width: `${(done.length / items.length) * 100}%` }} />
                </span>
                <Roll value={t.progress(done.length, items.length)} />
              </span>
              <button
                type="button"
                className={styles.send}
                onClick={send}
                disabled={done.length < items.length}
                data-demo="send"
              >
                {t.send}
              </button>
            </div>
            <div className={styles.body}>
              <div className={styles.list} role="list" ref={list}>
                <span className={styles.listHead} aria-hidden="true">
                  <span>{t.product}</span>
                  <span>{t.trend}</span>
                  <span>{t.recommended}</span>
                  <span>{t.order}</span>
                </span>
                {items.map((x, i) => {
                  const r = recommend(x, stock[i]);
                  const q = qty[i];
                  return (
                    <button
                      key={i}
                      type="button"
                      role="listitem"
                      className={cx(styles.row, pick === i && styles.rowOn, done.includes(i) && styles.rowDone)}
                      onClick={() => setPick(i)}
                      data-demo={`row-${i}`}
                    >
                      <span className={styles.name}>
                        {done.includes(i) ? (
                          <Glyph name="check" stroke={3} className={styles.tick3} />
                        ) : (
                          <span className={styles.bullet} />
                        )}
                        {t.names[i]}
                      </span>
                      <Spark it={x} />
                      <span className={styles.num}>
                        <Roll value={r} />
                      </span>
                      <span className={cx(styles.num, q === null ? styles.blank : styles.strong)}>
                        {q === null ? "—" : <Roll value={q} />}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className={styles.detail} key={pick}>
                <span className={styles.detailHead}>
                  {t.names[pick]}
                  <span className={styles.legend}>
                    <i className={styles.legendActual} />
                    {t.actual}
                    <i className={styles.legendNext} />
                    {t.forecast}
                  </span>
                </span>
                <Chart it={it} t={t} />
                <div className={styles.calc}>
                  <span className={styles.calcRow} style={{ "--i": 0 } as CSSProperties}>
                    <span>{t.demand}</span>
                    <span className={styles.track}>
                      <i className={styles.barBase} style={{ left: 0, width: pct(it.next) }} />
                    </span>
                    <b>{it.next}</b>
                  </span>
                  <span className={styles.calcRow} style={{ "--i": 1 } as CSSProperties}>
                    <span>{t.minusStock}</span>
                    <span className={styles.track}>
                      <i className={styles.barMinus} style={{ left: pct(after), width: pct(it.next - after) }} />
                    </span>
                    <span className={styles.stepper}>
                      <button type="button" onClick={() => changeStock(-1)} aria-label={`${t.stock} ${t.less}`}>
                        <Glyph name="minus" stroke={2.4} />
                      </button>
                      <b>
                        <Roll value={stock[pick]} />
                      </b>
                      <button
                        type="button"
                        onClick={() => changeStock(1)}
                        aria-label={`${t.stock} ${t.more}`}
                        data-demo="stock-plus"
                      >
                        <Glyph name="plus" stroke={2.4} />
                      </button>
                    </span>
                  </span>
                  <span className={styles.calcRow} style={{ "--i": 2 } as CSSProperties}>
                    <span>{t.plusSafety}</span>
                    <span className={styles.track}>
                      <i className={styles.barPlus} style={{ left: pct(after), width: pct(it.safety) }} />
                    </span>
                    <b>{it.safety}</b>
                  </span>
                  <span className={cx(styles.calcRow, styles.calcTotal)} style={{ "--i": 3 } as CSSProperties}>
                    <span>{t.equals}</span>
                    <span className={styles.track}>
                      <i className={styles.barTotal} style={{ left: 0, width: pct(rec) }} />
                    </span>
                    <b>
                      <Roll value={rec} />
                    </b>
                  </span>
                </div>
                <div className={styles.decide}>
                  <span className={styles.qtyLabel}>{t.quantity}</span>
                  <span className={cx(styles.stepper, styles.big)}>
                    <button type="button" onClick={() => changeQty(-1)} aria-label={`${t.quantity} ${t.less}`}>
                      <Glyph name="minus" stroke={2.4} />
                    </button>
                    <b>
                      <Roll value={amount} />
                    </b>
                    <button
                      type="button"
                      onClick={() => changeQty(1)}
                      aria-label={`${t.quantity} ${t.more}`}
                      data-demo="qty-plus"
                    >
                      <Glyph name="plus" stroke={2.4} />
                    </button>
                  </span>
                  <span className={cx(styles.badge, diff !== 0 && styles.badgeEdit)}>
                    <Roll value={diff === 0 ? t.asIs : t.diff(diff)} />
                  </span>
                  <button type="button" className={styles.confirm} onClick={confirm} data-demo="confirm">
                    {t.confirm}
                  </button>
                </div>
              </div>
            </div>
            {toast ? (
              <span key={toast} className={styles.toast} role="status">
                <Glyph name="check" stroke={2.6} />
                {t.sent(done.length)}
              </span>
            ) : null}
          </div>
        </Tablet>
      </div>
    </Stage>
  );
}
