import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caseMeta, caseStudies } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, hasBody } from "../_components/site";
import { CaseFigure } from "../_components/case-figures";
import { CaseIndex } from "./case-index";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].cases} | ${words[lang].name}`, alternates: alternates(lang, "/cases") };
}

// 全件をカードで並べ、領域で絞り込めるようにする。経験の領域の図はトップだけに置く（docs/decisions/0051・0056）
export default async function Cases({ params }: PageProps<"/[lang]/cases">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/cases" />;
  const w = words[lang];
  const items = caseStudies.map((c) => ({
    slug: c.slug,
    area: c.area,
    title: c.title,
    summary: c.summary,
    meta: caseMeta(c),
    role: c.role,
    thumb: <CaseFigure slug={c.slug} />,
  }));

  return (
    <Page lang={lang} path="/cases">
      <main className="wrap page">
        <PageTitle en="Case studies">{w.cases}</PageTitle>
        <CaseIndex lang={lang} items={items} />
      </main>
    </Page>
  );
}
