import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import library from "@/public/images/hontabi/library.png";
import map from "@/public/images/hontabi/map.png";
import gathering from "@/public/images/hontabi/gathering.jpg";
import { caseMeta, caseStudies, site, type CaseStudy } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, Text, hasBody } from "../_components/site";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].cases} | ${words[lang].name}`, alternates: alternates(lang, "/cases") };
}

// 全件の全文を1ページに並べる。1件ずつのページは作らない（docs/decisions/0040、0042）
// 仕事を主に、開発を副に置く（docs/decisions/0039）
export default async function Cases({ params }: PageProps<"/[lang]/cases">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/cases" />;

  return (
    <Page lang={lang} path="/cases">
      <main className="wrap page">
        <PageTitle en="Case studies">{words[lang].cases}</PageTitle>
        {caseStudies
          .filter((c) => c.group === "work")
          .map((c) => (
            <CaseArticle key={c.slug} c={c} />
          ))}
        <div className="sub">
          <p className="sub-heading">{words[lang].development}</p>
          {caseStudies
            .filter((c) => c.group === "development")
            .map((c) => (
              <CaseArticle key={c.slug} c={c} />
            ))}
        </div>
      </main>
    </Page>
  );
}

// 1件の並びは docs/decisions/0035。状況 → 課題 → 役割 → 進め方 → 結果（docs/decisions/0014）
// id は、トップと、1件だけを送るときに指す位置
function CaseArticle({ c }: { c: CaseStudy }) {
  return (
    <article id={c.slug} className="case">
      <p className="case-meta">{caseMeta(c)}</p>
      <h2 className="case-h2">{c.title}</h2>
      <p className="lead">
        <Text>{c.summary}</Text>
      </p>

      {c.slug === "hontabi" ? (
        <>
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
          <figure className="photo">
            <Image src={gathering} alt="本と旅人の読書会の参加者が、本を手に集まった写真" sizes="(max-width: 860px) 100vw, 640px" />
            <figcaption>アプリが回している読書会「本と旅人」</figcaption>
          </figure>
        </>
      ) : null}

      {c.sections.map((s) => (
        <section key={s.heading} className="case-section">
          <h3>{s.heading}</h3>
          {s.list ? (
            <ul className="case-points">
              {s.body.map((p, i) => (
                <li key={i}>
                  <Text>{p}</Text>
                </li>
              ))}
            </ul>
          ) : (
            s.body.map((p, i) => (
              <p key={i}>
                <Text>{p}</Text>
              </p>
            ))
          )}
        </section>
      ))}

      <section className="case-section">
        <h3>使った技術</h3>
        <p>{c.technologies}</p>
      </section>

      {c.slug === "hontabi" ? (
        <p className="links">
          <a className="text-link" href={site.hontotabibito}>
            本と旅人のサイト
          </a>
        </p>
      ) : null}
    </article>
  );
}
