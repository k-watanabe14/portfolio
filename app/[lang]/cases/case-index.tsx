"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, ViewTransition, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { areas, type Area, type Slug } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { AllIcon, AreaIcon } from "../_components/icons";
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

/** 6列の格子で、各行の幅の組。大きい絵と小さい絵が交互に来る */
const rows = [
  [4, 2],
  [2, 2, 2],
  [2, 4],
  [2, 2, 2],
];

function spans(n: number) {
  const out: number[] = [];
  for (let r = 0; out.length < n; r++) {
    const row = rows[r % rows.length];
    const left = n - out.length;
    out.push(...(left < row.length ? Array<number>(left).fill(6 / left) : row));
  }
  return out;
}

function Tiles({ lang, items, area }: Props & { area: Area | null }) {
  const w = words[lang];
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = strip.current;
    const on = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!box || !on || box.scrollWidth <= box.clientWidth) return;
    box.scrollLeft = on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2;
  }, [area]);

  return (
    <div ref={strip} className={styles.areaTiles} role="group" aria-label={w.areas}>
      {[null, ...areas].map((a) => (
        <button
          key={a ?? "all"}
          type="button"
          className={styles.areaTile}
          aria-pressed={area === a}
          onClick={() => choose(a)}
        >
          <span className={styles.tileFace}>{a ? <AreaIcon area={a} size={26} /> : <AllIcon size={26} />}</span>
          <span className={styles.tileName}>
            {a ? w.areaNames[a] : w.all}
            <span className={styles.tileCount}>{a ? items.filter((c) => c.area === a).length : items.length}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function CaseGrid({ lang, shown }: { lang: Language; shown: CaseIndexItem[] }) {
  const w = words[lang];
  const widths = spans(shown.length);

  return (
    <ol className={styles.caseList}>
      {shown.map((c, i) => (
        <ViewTransition key={c.slug} name={`case-card-${c.slug}`} share="grow" default="none">
          <li
            className={styles.caseItem}
            data-big={widths[i] >= 4 || undefined}
            style={{ "--span": widths[i] } as CSSProperties}
          >
            <span className={styles.caseShot}>
              <Image
                className={styles.casePhoto}
                src={c.still}
                alt=""
                width={1600}
                height={900}
                sizes={`(max-width: 671px) 100vw, (max-width: 1055px) 50vw, ${Math.round((1120 * widths[i]) / 6)}px`}
              />
            </span>
            <h2 className={styles.caseTitle}>
              <Link className={styles.caseLink} href={`/${lang}/cases/${c.slug}`} transitionTypes={["case-open"]}>
                {c.title}
              </Link>
            </h2>
            <p className={styles.caseArea}>
              <AreaIcon area={c.area} size={14} />
              {w.areaNames[c.area]}
            </p>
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
      <Tiles lang={lang} items={items} area={area} />
      <p className="visually-hidden" role="status">
        {w.shownCases(shown.length)}
      </p>
      <CaseGrid lang={lang} shown={shown} />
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
