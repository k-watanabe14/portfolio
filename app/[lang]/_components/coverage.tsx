import Link from "next/link";
import { areas, caseStudies, phases } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { AreaIcon } from "./icons";
import { href } from "./site";

// 経験の領域と担当した工程の図。領域ごとに案件を並べ、担当した工程を帯で塗る（docs/decisions/0048）
// 何ができる人かを、読まずに見て分かるようにする。トップだけに置く（docs/decisions/0051）
// 見出しの行は目で見るためのもの。読み上げでは、各案件の帯が工程の名前ごと読まれる
export function Coverage({ lang }: { lang: Language }) {
  const w = words[lang];
  return (
    <div className="coverage">
      <div className="coverage-head" aria-hidden="true">
        <span className="coverage-case-col">{w.cases}</span>
        <span className="coverage-role-col">{w.role}</span>
        <span className="coverage-track coverage-phase-names">
          {phases.map((p) => (
            <span key={p}>{p}</span>
          ))}
        </span>
      </div>
      <ul className="coverage-groups">
        {areas.map((area) => (
          <li key={area} className="coverage-group">
            <p className="coverage-area">
              <AreaIcon area={area} size={20} />
              {area}
            </p>
            <ul>
              {caseStudies
                .filter((c) => c.area === area)
                .map((c) => (
                  <li key={c.slug} className="coverage-row">
                    <span className="coverage-case-col">
                      <Link className="coverage-case" href={href(lang, `/cases/${c.slug}`)}>
                        {c.short}
                      </Link>
                    </span>
                    <span className="coverage-role-col coverage-role">{c.role}</span>
                    <span className="coverage-track">
                      <span className="visually-hidden">
                        {w.phases}：{c.phases.join("・")}
                      </span>
                      {phases.map((p) => (
                        <span key={p} className={c.phases.includes(p) ? "on" : undefined} aria-hidden="true" />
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
