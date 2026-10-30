import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, Text, hasBody, href } from "../_components/site";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].cases} | ${words[lang].name}`, alternates: alternates(lang, "/cases") };
}

// トップと同じ4件（docs/decisions/0035）
export default async function Cases({ params }: PageProps<"/[lang]/cases">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/cases" />;

  return (
    <Page lang={lang} path="/cases">
      <main className="wrap page">
        <PageTitle en="Case studies">{words[lang].cases}</PageTitle>
        <ol className="case-list">
          {caseStudies.map((c) => (
            <li key={c.slug}>
              <p className="case-meta">
                {c.kind}　{c.period}
              </p>
              <Link className="case-title" href={href(lang, `/cases/${c.slug}`)}>
                {c.title}
              </Link>
              <p>
                <Text>{c.summary}</Text>
              </p>
            </li>
          ))}
        </ol>
      </main>
    </Page>
  );
}
