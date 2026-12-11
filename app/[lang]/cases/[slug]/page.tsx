import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseBySlug, caseMeta, caseStudies, phases, site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { CaseFigure } from "../../_components/case-figures";
import { ActionIcon, AreaIcon, ChallengeIcon, ResultIcon } from "../../_components/icons";
import { ComingSoon, More, Page, Text, hasBody, href } from "../../_components/site";

// 事例は1件ずつのページにする（docs/decisions/0043）。一覧に無い事例は 404
export async function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const c = caseBySlug(slug);
  if (!isLanguage(lang) || !c) notFound();
  return {
    title: `${c.title} | ${words[lang].cases} | ${words[lang].name}`,
    description: c.summary,
    alternates: alternates(lang, `/cases/${slug}`),
  };
}

// 経歴書のスライドと同じ中身で、縦1列に並べる（docs/decisions/0044・0045）。上に題と事実、幅いっぱいに概念図、その下に「背景と課題 → 取り組み → 結果」、役割・工程・技術を縦に積む
export default async function CaseDetail({ params }: PageProps<"/[lang]/cases/[slug]">) {
  const { lang, slug } = await params;
  const c = caseBySlug(slug);
  if (!isLanguage(lang) || !c) notFound();
  const path = `/cases/${slug}` as const;
  if (!hasBody(lang)) return <ComingSoon lang={lang} path={path} />;
  const w = words[lang];
  const index = caseStudies.indexOf(c);
  const previous = caseStudies[index - 1];
  const next = caseStudies[index + 1];

  return (
    <Page lang={lang} path={path}>
      <main className="wrap page case-page">
        <p className="crumb">
          <Link href={href(lang, "/cases")}>{w.cases}</Link>
        </p>

        <header className="cp-head">
          <p className="cp-field">
            <AreaIcon area={c.area} size={22} />
            {c.field}
          </p>
          <h1 className="cp-title">{c.title}</h1>
          <p className="case-meta">{caseMeta(c)}</p>
          <p className="lead">
            <Text>{c.summary}</Text>
          </p>
        </header>

        <div className="cp-figure">
          <CaseFigure slug={c.slug} />
        </div>

        {/* 1列に縦に積む。役割は取り組みと分け、結果の下（担当した工程の上）に置く */}
        <ol className="cp-flow">
          <li>
            <h2 className="cp-step">
              <ChallengeIcon size={22} />
              {w.challenge}
            </h2>
            <p>
              <Text>{c.challenge}</Text>
            </p>
          </li>
          <li>
            <h2 className="cp-step">
              <ActionIcon size={22} />
              {w.actions}
            </h2>
            <ul className="case-points">
              {c.actions.map((a) => (
                <li key={a}>
                  <Text>{a}</Text>
                </li>
              ))}
            </ul>
          </li>
          <li className="cp-result">
            <h2 className="cp-step">
              <ResultIcon size={22} />
              {w.result}
            </h2>
            <p>
              <Text>{c.result}</Text>
            </p>
          </li>
        </ol>

        <section className="cp-side">
          <div>
            <h2 className="cp-label">{w.role}</h2>
            <p className="cp-role-line">
              <span className="cp-role">{c.role}</span>
              <Text>{c.roleDetail}</Text>
            </p>
          </div>
          <div>
            <h2 className="cp-label">{w.phases}</h2>
            <ol className="phases">
              {phases.map((p) => (
                <li key={p} className={c.phases.includes(p) ? "on" : undefined} aria-hidden={c.phases.includes(p) ? undefined : true}>
                  {p}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="cp-label">{w.technologies}</h2>
            <ul className="techs">
              {c.technologies.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          {c.notes?.map((n) => (
            <div key={n.heading}>
              <h2 className="cp-label">{n.heading}</h2>
              <p>
                <Text>{n.body}</Text>
              </p>
            </div>
          ))}
          {c.slug === "hontabi" ? (
            <p className="links">
              <a className="text-link" href={site.hontotabibito}>
                本と旅人のサイト
              </a>
            </p>
          ) : null}
        </section>

        <nav className="cp-nav" aria-label={w.cases}>
          {previous ? (
            <Link className="cp-nav-prev" href={href(lang, `/cases/${previous.slug}`)}>
              <span className="case-meta">{w.previousCase}</span>
              {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="cp-nav-next" href={href(lang, `/cases/${next.slug}`)}>
              <span className="case-meta">{w.nextCase}</span>
              {next.title}
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <div className="band-more">
          <More href={href(lang, "/cases")}>{w.cases}</More>
        </div>
      </main>
    </Page>
  );
}
