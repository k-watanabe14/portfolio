import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { Coverage } from "../_components/coverage";
import { CaseGroups, ComingSoon, Page, PageTitle, hasBody } from "../_components/site";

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
          <Coverage lang={lang} />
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
