"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, ViewTransition, type ReactNode } from "react";
import { areas, type Area, type Slug } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { AreaIcon } from "../_components/icons";
import styles from "./cases.module.css";

export type CaseIndexItem = {
  slug: Slug;
  number: string;
  area: Area;
  title: ReactNode;
  summary: string;
  period: string;
  role: string;
  thumb: ReactNode;
};

type Props = { lang: Language; items: CaseIndexItem[] };

function isArea(value: string | null): value is Area {
  return (areas as readonly (string | null)[]).includes(value);
}

function choose(area: Area | null) {
  const params = new URLSearchParams(window.location.search);
  if (area) params.set("area", area);
  else params.delete("area");
  const query = params.toString();
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

function View({ lang, items, area }: Props & { area: Area | null }) {
  const w = words[lang];
  const shown = area ? items.filter((c) => c.area === area) : items;

  return (
    <>
      <div className={styles.caseFilter} role="group" aria-label={w.areas}>
        <button type="button" aria-pressed={area === null} onClick={() => choose(null)}>
          {w.all}
          <span className={styles.caseFilterCount}>{items.length}</span>
        </button>
        {areas.map((a) => (
          <button key={a} type="button" aria-pressed={area === a} onClick={() => choose(a)}>
            <AreaIcon area={a} size={16} />
            {w.areaNames[a]}
            <span className={styles.caseFilterCount}>{items.filter((c) => c.area === a).length}</span>
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">
        {w.shownCases(shown.length)}
      </p>
      <ol className={styles.caseCards}>
        {shown.map((c) => (
          <ViewTransition key={c.slug} name={`case-card-${c.slug}`} share="grow" default="none">
            <li className={styles.caseCard}>
              <div className={styles.caseCardThumb} aria-hidden="true" inert>
                {c.thumb}
              </div>
              <div className={styles.caseCardBody}>
                <p className={styles.caseCardArea}>
                  <span className={styles.caseCardNumber}>{c.number}</span>
                  <AreaIcon area={c.area} size={14} />
                  {w.areaNames[c.area]}
                </p>
                <h2 className={styles.caseCardTitle}>
                  <Link
                    className={styles.caseCardLink}
                    href={`/${lang}/cases/${c.slug}`}
                    transitionTypes={["case-open"]}
                  >
                    {c.title}
                  </Link>
                </h2>
                <p className={styles.caseCardSummary}>{c.summary}</p>
                <p className={styles.caseCardMeta}>
                  <span>{c.period}</span>
                  <span>{c.role}</span>
                </p>
              </div>
            </li>
          </ViewTransition>
        ))}
      </ol>
    </>
  );
}

function Filtered(props: Props) {
  const area = useSearchParams().get("area");
  return <View {...props} area={isArea(area) ? area : null} />;
}

export function CaseIndex(props: Props) {
  return (
    <Suspense fallback={<View {...props} area={null} />}>
      <Filtered {...props} />
    </Suspense>
  );
}
