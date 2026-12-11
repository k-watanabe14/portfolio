"use client";

import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";
import { areas, type Area } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { AreaIcon } from "../_components/icons";

export type CaseIndexItem = { slug: string; area: Area; title: string; summary: string; meta: string; role: string };

// 事例のページ。全件を1件1行で並べ、領域で絞り込む（docs/decisions/0051）
// 箱を同じ大きさで並べる型は使わない（docs/rules/design.md 4章）。JavaScript が動かなくても、全件が出る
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
      <ol className="case-index" aria-live="polite">
        {shown.map((c) => (
          <li key={c.slug}>
            <p className="case-index-area">
              <AreaIcon area={c.area} size={18} />
              {c.area}
            </p>
            <Link className="case-index-title" href={`/${lang}/cases/${c.slug}` as Route}>
              {c.title}
            </Link>
            <p className="case-index-summary">{c.summary}</p>
            <p className="case-index-meta">
              {c.meta}
              <span>
                {w.role}：{c.role}
              </span>
            </p>
          </li>
        ))}
      </ol>
    </>
  );
}
