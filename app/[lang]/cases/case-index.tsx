"use client";

import type { Route } from "next";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { areas, type Area } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { AreaIcon } from "../_components/icons";

export type CaseIndexItem = {
  slug: string;
  number: string;
  area: Area;
  title: string;
  summary: string;
  period: string;
  role: string;
  thumb: ReactNode;
};

// 事例のページ。全件を、上に画を置いた暗いカードで並べ、領域で絞り込む（docs/decisions/0051・0060）
// 画は事例を見分けるためのもの。読み上げでは飛ばす。JavaScript が動かなくても、全件が出る
export function CaseIndex({ lang, items }: { lang: Language; items: CaseIndexItem[] }) {
  const w = words[lang];
  const [area, setArea] = useState<Area | null>(null);
  const shown = area ? items.filter((c) => c.area === area) : items;

  return (
    <>
      <div className="case-filter" role="group" aria-label={w.areas}>
        <button type="button" aria-pressed={area === null} onClick={() => setArea(null)}>
          {w.all}
          <span className="case-filter-count">{items.length}</span>
        </button>
        {areas.map((a) => (
          <button key={a} type="button" aria-pressed={area === a} onClick={() => setArea(a)}>
            <AreaIcon area={a} size={16} />
            {a}
            <span className="case-filter-count">{items.filter((c) => c.area === a).length}</span>
          </button>
        ))}
      </div>
      <ol className="case-cards" aria-live="polite">
        {shown.map((c) => (
          <li key={c.slug} className="case-card">
            <Link className="case-card-link" href={`/${lang}/cases/${c.slug}` as Route}>
              <div className="case-card-thumb" aria-hidden="true" inert>
                {c.thumb}
              </div>
              <div className="case-card-body">
                <p className="case-card-area">
                  <span className="case-card-number">{c.number}</span>
                  <AreaIcon area={c.area} size={14} />
                  {c.area}
                </p>
                <h2 className="case-card-title">{c.title}</h2>
                <p className="case-card-summary">{c.summary}</p>
                <p className="case-card-meta">
                  <span>{c.period}</span>
                  <span>{c.role}</span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
