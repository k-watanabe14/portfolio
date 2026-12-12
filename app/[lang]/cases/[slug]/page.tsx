import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caseStudy, content, isSlug, slugs } from "@/lib/content";
import { isLanguage } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Page, Text } from "../../_components/site";
import { CaseMotion } from "./case-motion";
import {
  Actions,
  Changes,
  Contact,
  Crumb,
  Demo,
  FirstSteps,
  Hard,
  Head,
  Neighbors,
  Notes,
  Result,
  Role,
  Row,
  Shell,
} from "./sections";
import s from "./page.module.css";

export async function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/cases/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLanguage(lang) || !isSlug(slug)) notFound();
  const c = caseStudy(lang, slug);
  return pageMetadata(lang, `/cases/${slug}`, [c.title, words[lang].cases], c.summary);
}

export default async function CaseDetail({ params }: PageProps<"/[lang]/cases/[slug]">) {
  const { lang, slug } = await params;
  if (!isLanguage(lang) || !isSlug(slug)) notFound();
  const c = caseStudy(lang, slug);
  const w = words[lang];
  const text = content(lang);
  const index = slugs.indexOf(slug);
  const previous = caseStudy(lang, slugs[(index - 1 + slugs.length) % slugs.length]);
  const next = caseStudy(lang, slugs[(index + 1) % slugs.length]);

  return (
    <Page lang={lang} path={`/cases/${slug}`}>
      <Shell>
        <Crumb lang={lang} c={c} />
        <Head lang={lang} c={c} />
        <Result lang={lang} c={c} />
        <Changes lang={lang} c={c} />
        <Demo lang={lang} c={c} />
        <Row label={w.challenge}>
          <p className={s.lede}>
            <Text phrases>{c.challenge}</Text>
          </p>
        </Row>
        <Actions lang={lang} c={c} />
        <Hard lang={lang} c={c} />
        <Notes c={c} />
        <Role lang={lang} c={c} />
        <FirstSteps lang={lang} c={c} steps={text.firstSteps?.[c.area]} />
        <Contact lang={lang} body={text.contact.description} />
        <Neighbors lang={lang} previous={previous} next={next} />
      </Shell>
      <CaseMotion />
    </Page>
  );
}
