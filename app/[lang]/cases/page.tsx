import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { caseStudies, content } from "@/lib/content";
import { isLanguage } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { ViewTransition } from "react";
import { Page, PageTitle } from "../_components/site";
import { Phrases } from "../_components/phrases";
import { CaseIndex } from "./case-index";
import ui from "../_components/site.module.css";
import styles from "./cases.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/cases">): Promise<Metadata> {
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
    thumb: (
      <Image
        src={`/images/cases/demo/${c.slug}-${lang}.jpg`}
        alt=""
        width={1600}
        height={900}
        sizes="(max-width: 671px) 100vw, 540px"
      />
    ),
  }));

  return (
    <Page lang={lang} path="/cases">
      <ViewTransition
        enter={{ "case-back": "page-in", default: "none" }}
        exit={{ "case-open": "page-out", default: "none" }}
        default="none"
      >
        <main className={`${ui.wrap} ${ui.page}`}>
          <PageTitle>{w.cases}</PageTitle>
          <div className={styles.caseStage}>
            <CaseIndex lang={lang} items={items} />
          </div>
        </main>
      </ViewTransition>
    </Page>
  );
}
