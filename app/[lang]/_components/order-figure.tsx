"use client";

import { useId, useState, type ReactNode } from "react";
import { PersonIcon } from "./icons";

const max = 120;
const pct = (n: number) => `${(Math.max(0, n) / max) * 100}%`;

const need = 55;
const stores = [
  { name: "店舗A", order: 72, result: "多すぎて廃棄", bad: true },
  { name: "店舗B", order: 38, result: "足りずに欠品", bad: true },
  { name: "店舗C", order: 57, result: "ほぼ見合う", bad: false },
];

type Bar = { from: number; to: number; tone: "base" | "minus" | "plus" | "total" };

function Track({ from, to, tone }: Bar) {
  const a = Math.max(0, Math.min(from, to));
  const b = Math.max(0, Math.max(from, to));
  return (
    <span className="fig-wf" aria-hidden="true">
      <span className={`fig-wf-bar fig-wf-${tone}`} style={{ left: pct(a), width: pct(b - a) }} />
    </span>
  );
}

function Slider({
  label,
  value,
  min,
  maxValue,
  onChange,
  bar,
}: {
  label: string;
  value: number;
  min: number;
  maxValue: number;
  onChange: (n: number) => void;
  bar: Bar;
}) {
  const id = useId();
  return (
    <div className="fig-slider">
      <label htmlFor={id}>{label}</label>
      <strong>{value}個</strong>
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

export function OrderFigure({ chart }: { chart: ReactNode }) {
  const [view, setView] = useState<"before" | "after">("after");
  const [demand, setDemand] = useState(55);
  const [stock, setStock] = useState(12);
  const [safety, setSafety] = useState(5);
  const order = Math.max(0, demand - stock + safety);
  const afterStock = Math.max(0, demand - stock);

  return (
    <>
      <div className="fig-switch" role="group" aria-label="導入の前と後">
        <button type="button" aria-pressed={view === "before"} onClick={() => setView("before")}>
          導入前
        </button>
        <button type="button" aria-pressed={view === "after"} onClick={() => setView("after")}>
          導入後
        </button>
      </div>

      {view === "before" ? (
        <div className="fig-col">
          <ul className="fig-stores">
            {stores.map((s, i) => (
              <li key={s.name}>
                <p className="fig-node-h">
                  <PersonIcon size={16} />
                  {s.name}の担当者
                </p>
                <div className="fig-store-track" aria-hidden="true">
                  <span className="fig-store-bar" style={{ width: pct(s.order) }} />
                  <span className="fig-store-need" style={{ left: pct(need) }}>
                    {i === 0 ? <span className="fig-store-need-label">必要 {need}</span> : null}
                  </span>
                </div>
                <p>
                  <strong>{s.order}個</strong>
                  <span className={s.bad ? "fig-store-bad" : undefined}>{s.result}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="fig-row">
          {chart}
          <span className="fig-arrow fig-arrow-right" aria-hidden="true" />
          <div className="fig-col fig-calc fig-calc-live">
            <p className="fig-label">発注量の計算</p>
            <Slider label="予測の需要" value={demand} min={0} maxValue={100} onChange={setDemand} bar={{ from: 0, to: demand, tone: "base" }} />
            <Slider label="− 在庫" value={stock} min={0} maxValue={60} onChange={setStock} bar={{ from: afterStock, to: demand, tone: "minus" }} />
            <Slider label="＋ 安全在庫" value={safety} min={0} maxValue={20} onChange={setSafety} bar={{ from: afterStock, to: afterStock + safety, tone: "plus" }} />
            <div className="fig-calc-total">
              <p>
                ＝ 発注の推奨
                <output aria-live="polite">
                  <strong>{order}個</strong>
                </output>
              </p>
              <Track from={0} to={order} tone="total" />
            </div>
          </div>
          <span className="fig-arrow fig-arrow-right" aria-hidden="true" />
          <div className="fig-mock">
            <p className="fig-mock-bar">
              <span aria-hidden="true" />
              発注の画面
            </p>
            <div className="fig-mock-b">
              <table className="fig-table fig-table-plain">
                <thead>
                  <tr>
                    <th scope="col">商品</th>
                    <th scope="col">推奨</th>
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ["商品A", order],
                      ["商品B", 22],
                      ["商品C", 15],
                      ["商品D", 30],
                    ] as const
                  ).map(([name, n], i) => (
                    <tr key={name} className={i === 0 ? "fig-row-on" : undefined}>
                      <td>{name}</td>
                      <td>{n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="fig-button">発注を確定</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
