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
import { CalendarIcon, IndustryIcon, PersonIcon, WorkIcon } from "../../_components/icons";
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
  const notes = c.notes ?? [];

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
          <p className="cp-label">{c.field}</p>
          <h1 className="cp-title">{c.title}</h1>
          <p className="cp-lead">
            <Text>{c.summary}</Text>
          </p>
          <ul className="cp-facts">
            <li>
              <PersonIcon size={18} />
              {c.role}
            </li>
            <li>
              <WorkIcon size={18} />
              {c.kind}
            </li>
            {c.industry ? (
              <li>
                <IndustryIcon size={18} />
                {c.industry}
              </li>
            ) : null}
            <li>
              <CalendarIcon size={18} />
              {w.dates(c.from, c.to)}
            </li>
          </ul>
        </header>

        {photo ? (
          <div className="cp-photo">
            <Image src={photo} alt="" sizes="(max-width: 1120px) 100vw, 1120px" loading="eager" fetchPriority="high" />
          </div>
        ) : null}

        <section className="cp-result">
          <h2 className="cp-label">{w.result}</h2>
          <p>
            <Text>{c.result}</Text>
          </p>
        </section>

        <div className="cp-pair">
          <section className="cp-card">
            <h2 className="cp-card-h">
              <span className="cp-num">1</span>
              {w.challenge}
            </h2>
            <p>
              <Text>{c.challenge}</Text>
            </p>
          </section>
          <section className="cp-card">
            <h2 className="cp-card-h">
              <span className="cp-num">2</span>
              {w.actions}
            </h2>
            <ol className="cp-actions">
              {c.actions.map((a) => (
                <li key={a}>
                  <Text>{a}</Text>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className="cp-card cp-figure">
          <h2 className="cp-card-h">
            <span className="cp-num">3</span>
            {w.mechanism}
          </h2>
          <CaseFigure slug={c.slug} lang={lang} />
        </section>

        {notes.length > 0 ? (
          <div className="cp-pair">
            {notes.map((n, i) => (
              <section key={n.heading} className="cp-card">
                <h2 className="cp-card-h">
                  <span className="cp-num">{4 + i}</span>
                  {n.heading}
                </h2>
                <p>
                  <Text>{n.body}</Text>
                </p>
                {i === notes.length - 1 && c.link && c.linkLabel ? (
                  <p className="cp-link">
                    <a className="text-link" href={c.link}>
                      {c.linkLabel}
                    </a>
                  </p>
                ) : null}
              </section>
            ))}
          </div>
        ) : null}

        <section className="cp-card cp-role">
          <h2 className="cp-card-h">
            <span className="cp-num">{4 + notes.length}</span>
            {w.role}
          </h2>
          <p>
            <strong className="cp-role-name">{c.role}</strong>
            <Text>{c.roleDetail}</Text>
          </p>
          <dl className="cp-terms">
            <dt>{w.phases}</dt>
            <dd>
              <ol className="cp-chips">
                {phases.map((p) => (
                  <li key={p} className={c.phases.includes(p) ? "on" : undefined} aria-hidden={c.phases.includes(p) ? undefined : true}>
                    {w.phaseNames[p]}
                  </li>
                ))}
              </ol>
            </dd>
            <dt>{w.technologies}</dt>
            <dd>
              <ul className="cp-chips">
                {c.technologies.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </dd>
          </dl>
          {notes.length === 0 && c.link && c.linkLabel ? (
            <p className="cp-link">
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
