import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caseStudies } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, hasBody } from "../_components/site";
import { CaseFigure } from "../_components/case-figures";
import { CasePhoto, hasCasePhoto } from "../_components/case-photo";
import { CaseIndex } from "./case-index";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].cases} | ${words[lang].name}`, alternates: alternates(lang, "/cases") };
}

export default async function Cases({ params }: PageProps<"/[lang]/cases">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/cases" />;
  const w = words[lang];
  const items = caseStudies(lang).map((c, i) => ({
    slug: c.slug,
    number: String(i + 1).padStart(2, "0"),
    area: c.area,
    title: c.title,
    summary: c.summary,
    period: w.dates(c.from, c.to),
    role: c.role,
    thumb: hasCasePhoto(c.slug) ? (
      <CasePhoto slug={c.slug} sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 360px" />
    ) : (
      <div className="case-card-figure">
        <CaseFigure slug={c.slug} />
      </div>
    ),
  }));

  return (
    <Page lang={lang} path="/cases">
      <main className="wrap page">
        <PageTitle en="Case studies">{w.cases}</PageTitle>
        <div className="case-stage">
          <CaseIndex lang={lang} items={items} />
        </div>
      </main>
    </Page>
  );
}
