import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { areas, caseStudies, phases } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { AreaIcon } from "../_components/icons";
import { CaseGroups, ComingSoon, Page, PageTitle, hasBody, href } from "../_components/site";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].cases} | ${words[lang].name}`, alternates: alternates(lang, "/cases") };
}

// 経験の領域の一覧と、代表的な事例を置く。1件ずつの中身は詳細のページ（docs/decisions/0043）
export default async function Cases({ params }: PageProps<"/[lang]/cases">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/cases" />;
  const w = words[lang];

  return (
    <Page lang={lang} path="/cases">
      <main className="wrap page">
        <PageTitle en="Case studies">{w.cases}</PageTitle>

        <section className="cases-section" aria-labelledby="areas">
          <h2 id="areas" className="section-h2">
            {w.areas}
          </h2>
          {/* 経歴書の案件一覧と同じ形。領域ごとに、案件・役割・担当した工程を並べる */}
          <div className="matrix" role="table" aria-labelledby="areas">
            <div className="matrix-head" role="row">
              <span role="columnheader" />
              <span role="columnheader">{w.cases}</span>
              <span role="columnheader">{w.role}</span>
              {phases.map((p) => (
                <span key={p} role="columnheader" className="matrix-phase">
                  {p}
                </span>
              ))}
            </div>
            {areas.map((area) => {
              const items = caseStudies.filter((c) => c.area === area);
              return (
                <div key={area} className="matrix-group" role="rowgroup">
                  {items.map((c, i) => (
                    <div key={c.slug} className="matrix-row" role="row">
                      <span role="rowheader" className="matrix-area">
                        {i === 0 ? (
                          <>
                            <AreaIcon area={area} size={22} />
                            {area}
                          </>
                        ) : null}
                      </span>
                      <span role="cell">
                        <Link className="matrix-case" href={href(lang, `/cases/${c.slug}`)}>
                          {c.short}
                        </Link>
                      </span>
                      <span role="cell" className="matrix-role">
                        {c.role}
                      </span>
                      {phases.map((p) => (
                        <span key={p} role="cell" className="matrix-phase">
                          {c.phases.includes(p) ? (
                            <span className="dot" role="img" aria-label={`${p}を担当`} />
                          ) : null}
                        </span>
                      ))}
                      <span className="matrix-phases-text">{c.phases.join("・")}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        <section className="cases-section" aria-labelledby="representative">
          <h2 id="representative" className="section-h2">
            {w.representativeCases}
          </h2>
          <CaseGroups lang={lang} />
        </section>
      </main>
    </Page>
  );
}
