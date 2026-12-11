import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caseStudies, content } from "@/lib/content";
import { isLanguage } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Page, PageTitle } from "../_components/site";
import { CasePhoto } from "../_components/case-photo";
import { Phrases } from "../_components/phrases";
import { CaseIndex } from "./case-index";
import ui from "../_components/site.module.css";
import styles from "./cases.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return pageMetadata(lang, "/cases", [words[lang].cases], content(lang).casesLead);
}

export default async function Cases({ params }: PageProps<"/[lang]/cases">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const w = words[lang];
  const items = caseStudies(lang).map((c, i) => ({
    slug: c.slug,
    number: String(i + 1).padStart(2, "0"),
    area: c.area,
    title: <Phrases>{c.title}</Phrases>,
    summary: c.summary,
    period: w.dates(c.from, c.to),
    role: c.role,
    thumb: <CasePhoto slug={c.slug} sizes="(max-width: 671px) 100vw, (max-width: 1100px) 50vw, 360px" />,
  }));

  return (
    <Page lang={lang} path="/cases">
      <main className={`${ui.wrap} ${styles.page} ${ui.page}`}>
        <PageTitle>{w.cases}</PageTitle>
        <div className={styles.caseStage}>
          <CaseIndex lang={lang} items={items} />
        </div>
      </main>
    </Page>
  );
}
