import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import library from "@/public/images/hontabi/library.png";
import map from "@/public/images/hontabi/map.png";
import gathering from "@/public/images/hontabi/gathering.jpg";
import { notFound } from "next/navigation";
import { caseStudies, site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, Text, hasBody, href } from "../../_components/site";

export async function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const c = caseStudies.find((x) => x.slug === slug);
  if (!isLanguage(lang) || !c) notFound();
  return { title: `${c.title} | ${words[lang].name}`, alternates: alternates(lang, `/cases/${slug}`) };
}

// 並びは docs/decisions/0035。状況 → 課題 → 役割 → 進め方 → 結果（docs/decisions/0014）
export default async function CaseStudyPage({ params }: PageProps<"/[lang]/cases/[slug]">) {
  const { lang, slug } = await params;
  const c = caseStudies.find((x) => x.slug === slug);
  if (!isLanguage(lang) || !c) notFound();
  const path = `/cases/${slug}` as const;
  if (!hasBody(lang)) return <ComingSoon lang={lang} path={path} />;
  const others = caseStudies.filter((x) => x.slug !== slug);

  return (
    <Page lang={lang} path={path}>
      <main className="wrap page case">
        <p className="page-label" lang="en">
          Case study
        </p>
        <p className="case-meta">
          {c.kind}　{c.period}
        </p>
        <h1 className="case-h1">{c.title}</h1>
        <p className="lead">
          <Text>{c.summary}</Text>
        </p>

        {c.slug === "hontabi" ? (
          <div className="screens">
            <figure className="screen">
              <Image src={library} alt="ほんたびの画面。参加者が読みたい本の一覧" sizes="(max-width: 860px) 44vw, 300px" />
              <figcaption>参加者の「読みたい本」と「読んだ本」を、みんなで見られる</figcaption>
            </figure>
            <figure className="screen">
              <Image src={map} alt="ほんたびの画面。会で使う書店やカフェの地図" sizes="(max-width: 860px) 44vw, 300px" />
              <figcaption>会で使う書店やカフェを、地図で探せる</figcaption>
            </figure>
          </div>
        ) : null}

        {c.slug === "hontabi" ? (
          <figure className="photo">
            <Image src={gathering} alt="本と旅人の読書会の参加者が、本を手に集まった写真" sizes="(max-width: 860px) 100vw, 640px" />
            <figcaption>アプリが回している読書会「本と旅人」</figcaption>
          </figure>
        ) : null}

        {c.sections.map((s) => (
          <section key={s.heading} className="case-section">
            <h2>{s.heading}</h2>
            {s.body.map((p, i) => (
              <p key={i}>
                <Text>{p}</Text>
              </p>
            ))}
          </section>
        ))}

        <section className="case-section">
          <h2>使った技術</h2>
          <p>{c.technologies}</p>
        </section>

        {c.slug === "hontabi" ? (
          <p className="links">
            <a className="text-link" href={site.hontotabibito}>
              本と旅人のサイト
            </a>
          </p>
        ) : null}

        <section className="others">
          <h2>{words[lang].otherCases}</h2>
          <ul>
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={href(lang, `/cases/${o.slug}`)}>{o.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Page>
  );
}
