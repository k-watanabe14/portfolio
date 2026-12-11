"use client";

import { useId, useState, type ReactNode } from "react";
import { byLanguage, type Language } from "@/lib/languages";
import { PersonIcon } from "./icons";
import styles from "./figures.module.css";

const max = 120;
const pct = (n: number) => `${(Math.max(0, n) / max) * 100}%`;

const need = 55;
const stores = [
  { order: 72, bad: true },
  { order: 38, bad: true },
  { order: 57, bad: false },
];

const text = byLanguage(
  {
    units: (n: number) => `${n}個`,
    stores: [
      { name: "店舗A", result: "多すぎて廃棄" },
      { name: "店舗B", result: "足りずに欠品" },
      { name: "店舗C", result: "ほぼ見合う" },
    ],
    staff: (store: string) => `${store}の担当者`,
    need: "必要",
    beforeAfter: "導入の前と後",
    before: "導入前",
    after: "導入後",
    calc: "発注量の計算",
    demand: "予測の需要",
    stock: "− 在庫",
    safety: "＋ 安全在庫",
    order: "＝ 発注の推奨",
    screen: "発注の画面",
    product: "商品",
    recommended: "推奨",
    products: ["商品A", "商品B", "商品C", "商品D"],
    confirm: "発注を確定",
  },
  {
    en: {
      units: (n: number) => `${n} units`,
      stores: [
        { name: "Store A", result: "Too many, wasted" },
        { name: "Store B", result: "Too few, out of stock" },
        { name: "Store C", result: "About right" },
      ],
      staff: (store: string) => `Staff at ${store}`,
      need: "Needed",
      beforeAfter: "Before and after the rollout",
      before: "Before",
      after: "After",
      calc: "Calculating the order",
      demand: "Forecast demand",
      stock: "− Stock",
      safety: "+ Safety stock",
      order: "= Recommended order",
      screen: "Ordering screen",
      product: "Product",
      recommended: "Recommended",
      products: ["Product A", "Product B", "Product C", "Product D"],
      confirm: "Confirm order",
    },
  },
);

type Bar = { from: number; to: number; tone: "base" | "minus" | "plus" | "total" };

const barTone: Record<Bar["tone"], string> = {
  base: styles.figWfBase,
  minus: styles.figWfMinus,
  plus: styles.figWfPlus,
  total: styles.figWfTotal,
};

function Track({ from, to, tone }: Bar) {
  const a = Math.max(0, Math.min(from, to));
  const b = Math.max(0, Math.max(from, to));
  return (
    <span className={styles.figWf} aria-hidden="true">
      <span className={`${styles.figWfBar} ${barTone[tone]}`} style={{ left: pct(a), width: pct(b - a) }} />
    </span>
  );
}

function Slider({
  units,
  label,
  value,
  min,
  maxValue,
  onChange,
  bar,
}: {
  units: (n: number) => string;
  label: string;
  value: number;
  min: number;
  maxValue: number;
  onChange: (n: number) => void;
  bar: Bar;
}) {
  const id = useId();
  return (
    <div className={styles.figSlider}>
      <label htmlFor={id}>{label}</label>
      <strong>{units(value)}</strong>
      <input
        id={id}
        type="range"
        min={min}
        max={maxValue}
        value={value}
        onChange={(e) => onChange(Number(e.currentTarget.value))}
      />
      <Track {...bar} />
    </div>
  );
}

export function OrderFigure({ lang, chart }: { lang: Language; chart: ReactNode }) {
  const t = text[lang];
  const [view, setView] = useState<"before" | "after">("after");
  const [demand, setDemand] = useState(55);
  const [stock, setStock] = useState(12);
  const [safety, setSafety] = useState(5);
  const order = Math.max(0, demand - stock + safety);
  const afterStock = Math.max(0, demand - stock);

  return (
    <>
      <div className={styles.figSwitch} role="group" aria-label={t.beforeAfter}>
        <button type="button" aria-pressed={view === "before"} onClick={() => setView("before")}>
          {t.before}
        </button>
        <button type="button" aria-pressed={view === "after"} onClick={() => setView("after")}>
          {t.after}
        </button>
      </div>

      {view === "before" ? (
        <div className={styles.figCol}>
          <ul className={styles.figStores}>
            {stores.map((s, i) => (
              <li key={t.stores[i].name}>
                <p className={styles.figNodeH}>
                  <PersonIcon size={16} />
                  {t.staff(t.stores[i].name)}
                </p>
                <div className={styles.figStoreTrack} aria-hidden="true">
                  <span className={styles.figStoreBar} style={{ width: pct(s.order) }} />
                  <span className={styles.figStoreNeed} style={{ left: pct(need) }}>
                    {i === 0 ? <span className={styles.figStoreNeedLabel}>
                        {t.need} {need}
                      </span> : null}
                  </span>
                </div>
                <p>
                  <strong>{t.units(s.order)}</strong>
                  <span className={s.bad ? styles.figStoreBad : undefined}>{t.stores[i].result}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className={styles.figRow}>
          {chart}
          <span className={styles.figArrow} aria-hidden="true" />
          <div className={`${styles.figCol} ${styles.figCalc} ${styles.figCalcLive}`}>
            <p className={styles.figLabel}>{t.calc}</p>
            <Slider units={t.units} label={t.demand} value={demand} min={0} maxValue={100} onChange={setDemand} bar={{ from: 0, to: demand, tone: "base" }} />
            <Slider units={t.units} label={t.stock} value={stock} min={0} maxValue={60} onChange={setStock} bar={{ from: afterStock, to: demand, tone: "minus" }} />
            <Slider units={t.units} label={t.safety} value={safety} min={0} maxValue={20} onChange={setSafety} bar={{ from: afterStock, to: afterStock + safety, tone: "plus" }} />
            <div className={styles.figCalcTotal}>
              <p>
                {t.order}
                <output aria-live="polite">
                  <strong>{t.units(order)}</strong>
                </output>
              </p>
              <Track from={0} to={order} tone="total" />
            </div>
          </div>
          <span className={styles.figArrow} aria-hidden="true" />
          <div className={styles.figMock}>
            <p className={styles.figMockBar}>
              <span aria-hidden="true" />
              {t.screen}
            </p>
            <div className={styles.figMockB}>
              <table className={`${styles.figTable} ${styles.figTablePlain}`}>
                <thead>
                  <tr>
                    <th scope="col">{t.product}</th>
                    <th scope="col">{t.recommended}</th>
                  </tr>
                </thead>
                <tbody>
                  {[order, 22, 15, 30].map((n, i) => (
                    <tr key={t.products[i]} className={i === 0 ? styles.figRowOn : undefined}>
                      <td>{t.products[i]}</td>
                      <td>{n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className={styles.figButton}>{t.confirm}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
