import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudy, isSlug, phases, slugs } from "@/lib/content";
import { isLanguage } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { CaseFigure } from "../../_components/case-figures";
import { photoFor } from "../../_components/case-photo";
import { ActionIcon, AreaIcon, ChallengeIcon, ResultIcon } from "../../_components/icons";
import { More, Page, Text, href } from "../../_components/site";

export async function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLanguage(lang) || !isSlug(slug)) notFound();
  const c = caseStudy(lang, slug);
  return pageMetadata(lang, `/cases/${slug}`, [c.title, words[lang].cases], c.summary);
}

export default async function CaseDetail({ params }: PageProps<"/[lang]/cases/[slug]">) {
  const { lang, slug } = await params;
  if (!isLanguage(lang) || !isSlug(slug)) notFound();
  const c = caseStudy(lang, slug);
  const path = `/cases/${slug}` as const;
  const w = words[lang];
  const index = slugs.indexOf(slug);
  const previous = index > 0 ? caseStudy(lang, slugs[index - 1]) : undefined;
  const next = index < slugs.length - 1 ? caseStudy(lang, slugs[index + 1]) : undefined;
  const photo = photoFor(c.slug);

  return (
    <Page lang={lang} path={path}>
      <main className="wrap page case-page">
        <nav aria-label={w.breadcrumb}>
          <ol className="crumb">
            <li>
              <Link href={href(lang, "")}>{w.home}</Link>
            </li>
            <li>
              <Link href={href(lang, "/cases")}>{w.cases}</Link>
            </li>
            <li aria-current="page">{c.title}</li>
          </ol>
        </nav>

        <header className="cp-head">
          <p className="cp-field">
            <AreaIcon area={c.area} size={22} />
            {c.field}
          </p>
          <h1 className="cp-title">{c.title}</h1>
          <p className="case-meta">{w.meta(c.kind, c.industry, w.dates(c.from, c.to))}</p>
          <p className="lead">
            <Text>{c.summary}</Text>
          </p>
        </header>

        {photo ? (
          <div className="cp-photo">
            <Image src={photo} alt="" sizes="(max-width: 1100px) 100vw, 1100px" loading="eager" fetchPriority="high" />
          </div>
        ) : null}

        <div className="cp-figure">
          <CaseFigure slug={c.slug} lang={lang} />
        </div>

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
                  {w.phaseNames[p]}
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
          {c.link && c.linkLabel ? (
            <p className="links">
              <a className="text-link" href={c.link}>
                {c.linkLabel}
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
