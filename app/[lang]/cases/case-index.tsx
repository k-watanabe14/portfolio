"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, ViewTransition, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { breakpoints } from "@/lib/breakpoints";
import { areas, type Area, type Slug } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { AreaIcon } from "../_components/icons";
import styles from "./cases.module.css";

export type CaseIndexItem = {
  slug: Slug;
  area: Area;
  title: ReactNode;
  summary: string;
  period: string;
  role: ReactNode;
  still: string;
};

type Props = { lang: Language; items: CaseIndexItem[] };

const pointing = `(min-width: ${breakpoints.lg}px) and (hover: hover) and (pointer: fine)`;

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

function usePointing() {
  return useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(pointing);
      query.addEventListener("change", change);
      return () => query.removeEventListener("change", change);
    },
    () => window.matchMedia(pointing).matches,
    () => false,
  );
}

type Glide = {
  x: number;
  y: number;
  toX: number;
  toY: number;
  placed: boolean;
  frame: number;
  row: HTMLElement | null;
  cursor: number | null;
};

function paint(preview: HTMLElement, glide: Glide) {
  preview.style.translate = `${glide.x}px ${glide.y}px`;
}

function aim(preview: HTMLElement, glide: Glide, row: HTMLElement, cursor: number | null) {
  glide.row = row;
  glide.cursor = cursor;
  const follow = cursor !== null && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const box = row.getBoundingClientRect();
  const top = (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) + 16;
  const x = follow ? cursor + 28 : box.right - preview.offsetWidth;
  const above = box.top - preview.offsetHeight - 12;
  glide.toX = Math.min(Math.max(x, 16), window.innerWidth - preview.offsetWidth - 16);
  glide.toY = above < top ? box.bottom + 12 : above;

  cancelAnimationFrame(glide.frame);
  if (!glide.placed || !follow) {
    glide.x = glide.toX;
    glide.y = glide.toY;
    glide.placed = true;
    paint(preview, glide);
    return;
  }
  const step = () => {
    glide.x += (glide.toX - glide.x) * 0.18;
    glide.y += (glide.toY - glide.y) * 0.18;
    paint(preview, glide);
    if (Math.abs(glide.toX - glide.x) + Math.abs(glide.toY - glide.y) > 0.5) {
      glide.frame = requestAnimationFrame(step);
    }
  };
  glide.frame = requestAnimationFrame(step);
}

function Still({ src, sizes }: { src: string; sizes: string }) {
  return <Image src={src} alt="" width={1600} height={900} sizes={sizes} />;
}

function CaseRows({ lang, shown }: { lang: Language; shown: CaseIndexItem[] }) {
  const w = words[lang];
  const floats = usePointing();
  const [active, setActive] = useState<Slug | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const glide = useRef<Glide>({ x: 0, y: 0, toX: 0, toY: 0, placed: false, frame: 0, row: null, cursor: null });

  useEffect(() => {
    const g = glide.current;
    if (!active) return;
    const follow = () => {
      if (preview.current && g.row) aim(preview.current, g, g.row, g.cursor);
    };
    window.addEventListener("scroll", follow, { passive: true });
    return () => {
      window.removeEventListener("scroll", follow);
      cancelAnimationFrame(g.frame);
    };
  }, [active]);

  function rest() {
    setActive(null);
    glide.current.placed = false;
    glide.current.row = null;
  }

  return (
    <>
      <div className={styles.caseHead} aria-hidden="true">
        <span>{w.cases}</span>
        <span>{w.areas}</span>
        <span>{w.role}</span>
        <span>{w.period}</span>
      </div>
      <ol className={styles.caseRows} data-pointing={(floats && active) || undefined} onPointerLeave={rest}>
        {shown.map((c) => (
          <ViewTransition key={c.slug} name={`case-card-${c.slug}`} share="grow" default="none">
            <li
              className={styles.caseRow}
              data-on={c.slug === active || undefined}
              onPointerMove={(e) => {
                if (!floats || e.pointerType !== "mouse" || !preview.current) return;
                if (active !== c.slug) setActive(c.slug);
                aim(preview.current, glide.current, e.currentTarget, e.clientX);
              }}
              onFocus={(e) => {
                if (!floats || !preview.current) return;
                setActive(c.slug);
                glide.current.placed = false;
                aim(preview.current, glide.current, e.currentTarget, null);
              }}
              onBlur={rest}
            >
              <div className={styles.caseThumb} aria-hidden="true" inert>
                <Still src={c.still} sizes="(max-width: 671px) 104px, 176px" />
              </div>
              <div className={styles.caseMain}>
                <h2 className={styles.caseTitle}>
                  <Link className={styles.caseLink} href={`/${lang}/cases/${c.slug}`} transitionTypes={["case-open"]}>
                    {c.title}
                  </Link>
                </h2>
                <p className={styles.caseSummary}>{c.summary}</p>
              </div>
              <div className={styles.caseFacts}>
                <p className={styles.caseArea}>
                  <AreaIcon area={c.area} size={14} />
                  {w.areaNames[c.area]}
                </p>
                <p className={styles.caseRole}>{c.role}</p>
                <p>{c.period}</p>
              </div>
            </li>
          </ViewTransition>
        ))}
      </ol>
      {floats ? (
        <div ref={preview} className={styles.casePreview} data-show={active || undefined} aria-hidden="true" inert>
          {shown.map((c) => (
            <div key={c.slug} data-on={c.slug === active || undefined}>
              <Still src={c.still} sizes="600px" />
            </div>
          ))}
        </div>
      ) : null}
    </>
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
      <CaseRows lang={lang} shown={shown} />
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
