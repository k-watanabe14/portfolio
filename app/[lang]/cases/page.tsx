import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caseStudies, content } from "@/lib/content";
import { isLanguage } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Page, PageTitle } from "../_components/site";
import { CaseFigure } from "../_components/case-figures";
import { CasePhoto, hasCasePhoto } from "../_components/case-photo";
import { CaseIndex } from "./case-index";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return pageMetadata(lang, "/cases", [words[lang].cases], content(lang).home.areasLead);
}

export default async function Cases({ params }: PageProps<"/[lang]/cases">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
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
        <CaseFigure slug={c.slug} lang={lang} />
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
