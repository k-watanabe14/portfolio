import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { Icon, type IconName } from "../../_components/icons";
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

const sectionIcons: Record<string, IconName> = {
  状況: "building",
  課題: "question",
  役割: "person",
  進め方: "steps",
  結果: "flag",
};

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
        <div className="case-head">
          <Icon name={c.icon} size={72} className="icon case-head-icon" />
          <h1 className="case-h1">{c.title}</h1>
        </div>
        <p className="lead">
          <Text>{c.summary}</Text>
        </p>

        {c.slug === "hontabi" ? (
          <div className="shots">
            {["申込状況", "受付", "卓の割り当て"].map((label) => (
              <div key={label} className="shot">
                画面の写し：{label}
                <br />
                あとで、実名が写らない形で撮る
              </div>
            ))}
          </div>
        ) : null}

        {c.sections.map((s) => (
          <section key={s.heading} className="case-section">
            <h2>
              {sectionIcons[s.heading] ? <Icon name={sectionIcons[s.heading]} size={22} /> : null}
              {s.heading}
            </h2>
            {s.body.map((p, i) => (
              <p key={i}>
                <Text>{p}</Text>
              </p>
            ))}
          </section>
        ))}

        <section className="case-section">
          <h2>
            <Icon name="code" size={22} />
            使った技術
          </h2>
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
