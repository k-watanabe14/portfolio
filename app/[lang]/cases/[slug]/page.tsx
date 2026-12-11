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
import { Phrases } from "../../_components/phrases";
import { CalendarIcon, IndustryIcon, PersonIcon, WorkIcon } from "../../_components/icons";
import { More, Page, Text, href } from "../../_components/site";
import ui from "../../_components/site.module.css";
import styles from "./page.module.css";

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
      <main className={`${ui.wrap} ${styles.page} ${ui.page} ${styles.casePage}`}>
        <nav aria-label={w.breadcrumb}>
          <ol className={styles.crumb}>
            <li>
              <Link href={href(lang, "")}>{w.home}</Link>
            </li>
            <li>
              <Link href={href(lang, "/cases")}>{w.cases}</Link>
            </li>
            <li aria-current="page">{c.title}</li>
          </ol>
        </nav>

        <header className={styles.cpHead}>
          <p className={styles.cpLabel}>{c.field}</p>
          <h1 className={styles.cpTitle}>
            <Phrases>{c.title}</Phrases>
          </h1>
          <ul className={styles.cpFacts}>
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
          <div className={styles.cpPhoto}>
            <Image src={photo} alt="" sizes="(max-width: 1120px) 100vw, 1120px" loading="eager" fetchPriority="high" />
          </div>
        ) : null}

        <section className={styles.cpResult}>
          <h2 className={styles.cpLabel}>
            <Phrases>{w.result}</Phrases>
          </h2>
          <p>
            <Text phrases>{c.result}</Text>
          </p>
          {c.highlight ? (
            <div className={styles.cpBig}>
              <span className={styles.cpBigNum}>
                {c.highlight.value.toLocaleString(lang)}
                <small>{c.highlight.unit}</small>
              </span>
              <span className={styles.cpBigLabel}>{c.highlight.label}</span>
            </div>
          ) : null}
        </section>

        <div className={styles.cpPair}>
          <section className={styles.cpCard}>
            <h2 className={styles.cpCardH}>
              <span className={styles.cpNum}>1</span>
              <Phrases>{w.challenge}</Phrases>
            </h2>
            <p>
              <Text>{c.challenge}</Text>
            </p>
          </section>
          <section className={styles.cpCard}>
            <h2 className={styles.cpCardH}>
              <span className={styles.cpNum}>2</span>
              <Phrases>{w.actions}</Phrases>
            </h2>
            <ol className={styles.cpActions}>
              {c.actions.map((a) => (
                <li key={a}>
                  <Text>{a}</Text>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className={`${styles.cpCard} ${styles.cpFigure}`}>
          <h2 className={styles.cpCardH}>
            <span className={styles.cpNum}>3</span>
            <Phrases>{w.mechanism}</Phrases>
          </h2>
          <CaseFigure slug={c.slug} lang={lang} />
        </section>

        {notes.length > 0 ? (
          <div className={styles.cpPair}>
            {notes.map((n, i) => (
              <section key={n.heading} className={styles.cpCard}>
                <h2 className={styles.cpCardH}>
                  <span className={styles.cpNum}>{4 + i}</span>
                  <Phrases>{n.heading}</Phrases>
                </h2>
                <p>
                  <Text>{n.body}</Text>
                </p>
                {i === notes.length - 1 && c.link && c.linkLabel ? (
                  <p className={styles.cpLink}>
                    <a className={styles.textLink} href={c.link}>
                      {c.linkLabel}
                    </a>
                  </p>
                ) : null}
              </section>
            ))}
          </div>
        ) : null}

        <section className={`${styles.cpCard} ${styles.cpRole}`}>
          <h2 className={styles.cpCardH}>
            <span className={styles.cpNum}>{4 + notes.length}</span>
            <Phrases>{w.role}</Phrases>
          </h2>
          <p>
            <strong className={styles.cpRoleName}>{c.role}</strong>
            <Text>{c.roleDetail}</Text>
          </p>
          <dl className={styles.cpTerms}>
            <dt>{w.phases}</dt>
            <dd>
              <ol className={styles.cpChips}>
                {phases.map((p) => (
                  <li key={p} className={c.phases.includes(p) ? styles.on : undefined} aria-hidden={c.phases.includes(p) ? undefined : true}>
                    {w.phaseNames[p]}
                  </li>
                ))}
              </ol>
            </dd>
            <dt>{w.technologies}</dt>
            <dd>
              <ul className={styles.cpChips}>
                {c.technologies.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </dd>
          </dl>
          {notes.length === 0 && c.link && c.linkLabel ? (
            <p className={styles.cpLink}>
              <a className={styles.textLink} href={c.link}>
                {c.linkLabel}
              </a>
            </p>
          ) : null}
        </section>

        <nav className={styles.cpNav} aria-label={w.cases}>
          {previous ? (
            <Link href={href(lang, `/cases/${previous.slug}`)}>
              <span className={styles.caseMeta}>{w.previousCase}</span>
              {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className={styles.cpNavNext} href={href(lang, `/cases/${next.slug}`)}>
              <span className={styles.caseMeta}>{w.nextCase}</span>
              {next.title}
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <div className={ui.bandMore}>
          <More href={href(lang, "/cases")}>{w.cases}</More>
        </div>
      </main>
    </Page>
  );
}
