"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, ViewTransition, type ReactNode } from "react";
import { areas, type Area, type Slug } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { AreaIcon, ArrowIcon } from "../_components/icons";
import styles from "./cases.module.css";

export type CaseIndexItem = {
  slug: Slug;
  area: Area;
  title: ReactNode;
  summary: string;
  still: string;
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

function CaseCards({ lang, shown }: { lang: Language; shown: CaseIndexItem[] }) {
  const w = words[lang];
  return (
    <ol className={styles.caseCards}>
      {shown.map((c) => (
        <ViewTransition key={c.slug} name={`case-card-${c.slug}`} share="grow" default="none">
          <li className={styles.caseCard}>
            <Image
              className={styles.casePhoto}
              src={c.still}
              alt=""
              width={1600}
              height={900}
              sizes="(max-width: 671px) 100vw, 560px"
            />
            <div className={styles.caseBody}>
              <p className={styles.caseArea}>
                <AreaIcon area={c.area} size={14} />
                {w.areaNames[c.area]}
              </p>
              <h2 className={styles.caseTitle}>
                <Link className={styles.caseLink} href={`/${lang}/cases/${c.slug}`} transitionTypes={["case-open"]}>
                  {c.title}
                </Link>
              </h2>
              <span className={styles.caseArrow} aria-hidden="true">
                <ArrowIcon size={16} />
              </span>
              <p className={styles.caseSummary}>{c.summary}</p>
            </div>
          </li>
        </ViewTransition>
      ))}
    </ol>
  );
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
      <CaseCards lang={lang} shown={shown} />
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
