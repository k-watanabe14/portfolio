"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Tablet } from "./devices";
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

type Item = { actual: number[]; next: number; stock: number; safety: number };

const items: Item[] = [
  { actual: [52, 55, 49, 58, 61, 40, 36, 54, 57, 51, 56, 63, 42, 38], next: 55, stock: 12, safety: 5 },
  { actual: [21, 24, 19, 22, 27, 30, 18, 20, 23, 21, 25, 29, 31, 19], next: 24, stock: 9, safety: 3 },
  { actual: [80, 76, 84, 90, 95, 70, 66, 82, 79, 85, 92, 98, 72, 69], next: 83, stock: 30, safety: 8 },
  { actual: [12, 10, 14, 11, 9, 16, 15, 12, 11, 13, 10, 9, 17, 14], next: 12, stock: 6, safety: 2 },
  { actual: [33, 35, 31, 38, 41, 28, 25, 34, 36, 32, 37, 40, 29, 27], next: 35, stock: 14, safety: 4 },
  { actual: [44, 47, 42, 49, 53, 38, 35, 45, 48, 43, 50, 54, 39, 36], next: 47, stock: 20, safety: 5 },
  { actual: [17, 15, 18, 16, 20, 14, 12, 17, 19, 16, 18, 21, 15, 13], next: 16, stock: 4, safety: 2 },
  { actual: [64, 68, 61, 70, 74, 57, 52, 66, 69, 63, 71, 76, 58, 55], next: 70, stock: 25, safety: 6 },
];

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
      <path d={`M${x(it.actual.length - 1)} ${y(it.actual.at(-1)!)}L${x(all.length - 1)} ${y(it.next)}`} className={styles.sparkNext} />
      <circle cx={x(all.length - 1)} cy={y(it.next)} r="2" />
    </svg>
  );
}

function Chart({ it, t }: { it: Item; t: (typeof text)["ja"] }) {
  const svg = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(420);
  useLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(220, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const h = Math.round(Math.min(170, Math.max(128, w * 0.36)));
  const pad = { l: 26, r: 50, t: 14, b: 22 };
  const gap = 44;
  const last = it.actual.length - 1;
  const step = (w - pad.l - pad.r - gap) / last;
  const max = Math.ceil((Math.max(...it.actual, it.next) * 1.2) / 10) * 10;
  const x = (i: number) => (i <= last ? pad.l + i * step : pad.l + last * step + gap);
  const y = (v: number) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
  const line = it.actual.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const end = last + 1;
  const band = Math.round(it.next * 0.12);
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
      <rect x={x(last) + 2} y={pad.t - 6} width={w - 8 - x(last) - 2} height={h - pad.t - pad.b + 6} className={styles.future} />
      <text x={x(last) - 4} y={h - 6} className={styles.tick} textAnchor="end">
        {t.today}
      </text>
      <text x={x(end)} y={h - 6} className={cx(styles.tick, styles.tickAccent)} textAnchor="middle">
        {t.tomorrow}
      </text>
      <path
        d={`M${x(last)} ${y(it.actual[last])}L${x(end)} ${y(it.next + band)}L${x(end)} ${y(it.next - band)}Z`}
        className={styles.band}
      />
      <path d={line} className={styles.actual} pathLength={1} />
      <path d={`M${x(last)} ${y(it.actual[last])}L${x(end)} ${y(it.next)}`} className={styles.next} />
      <circle cx={x(end)} cy={y(it.next)} r="5" className={styles.dot} />
      <g className={styles.callout}>
        <rect x={x(end) + 9} y={y(it.next) - 11} width="36" height="20" rx="5" />
        <text x={x(end) + 27} y={y(it.next) + 3.5} textAnchor="middle">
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
              <button type="button" className={styles.send} onClick={send} disabled={done.length < items.length} data-demo="send">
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
