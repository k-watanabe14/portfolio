import Link from "next/link";
import { areas, caseStudies, phases } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { AreaIcon } from "./icons";
import { href } from "./site";
import styles from "./coverage.module.css";

export function Coverage({ lang }: { lang: Language }) {
  const w = words[lang];
  return (
    <div className={styles.coverage}>
      <div className={styles.coverageHead} aria-hidden="true">
        <span className={styles.coverageCaseCol}>{w.cases}</span>
        <span className={styles.coverageRoleCol}>{w.role}</span>
        <span className={`${styles.coverageTrack} ${styles.coveragePhaseNames}`}>
          {phases.map((p) => (
            <span key={p}>{w.phaseNames[p]}</span>
          ))}
        </span>
      </div>
      <ul className={styles.coverageGroups}>
        {areas.map((area) => (
          <li key={area} className={styles.coverageGroup}>
            <p className={styles.coverageArea}>
              <AreaIcon area={area} size={20} />
              {w.areaNames[area]}
            </p>
            <ul>
              {caseStudies(lang)
                .filter((c) => c.area === area)
                .map((c) => (
                  <li key={c.slug} className={styles.coverageRow}>
                    <span className={styles.coverageCaseCol}>
                      <Link className={styles.coverageCase} href={href(lang, `/cases/${c.slug}`)}>
                        {c.short}
                      </Link>
                    </span>
                    <span className={`${styles.coverageRoleCol} ${styles.coverageRole}`}>{c.role}</span>
                    <span className={styles.coverageTrack}>
                      <span className="visually-hidden">
                        {w.phases}：{w.list(c.phases.map((p) => w.phaseNames[p]))}
                      </span>
                      {phases.map((p) => (
                        <span key={p} className={c.phases.includes(p) ? styles.on : undefined} aria-hidden="true" />
                      ))}
                    </span>
                  </li>
                ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
