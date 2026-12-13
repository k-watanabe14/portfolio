import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Fragment } from "react";
import { caseCutout } from "@/lib/case-stills";
import { career, careerSteps, caseStudy, content, type Slug } from "@/lib/content";
import { cx } from "@/lib/cx";
import { isLanguage, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { History } from "./_components/history";
import { ArrowIcon } from "./_components/icons";
import { ClosingBand } from "./_components/closing-band";
import { Phrases, phrases } from "./_components/phrases";
import { More, Page, href } from "./_components/site";
import { TopMotion } from "./_components/top-motion";
import portrait from "@/public/images/portrait.jpg";
import library from "@/public/images/hontabi/library.jpg";
import styles from "./page.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return pageMetadata(lang, "", [], content(lang).home.lead);
}

export default async function Top({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const w = words[lang];
  const { home: t, about, contact } = content(lang);
  const app = caseStudy(lang, "hontabi");

  return (
    <Page lang={lang} path="">
      <main className={styles.top} data-top>
        <TopMotion />
        <section className={styles.intro} data-intro>
          <div className={styles.stage} data-stage>
            <div className={styles.hero}>
              <div className={styles.who} data-fade>
                <Image
                  className={styles.whoPhoto}
                  src={portrait}
                  alt={t.portraitAlt}
                  sizes="64px"
                  loading="eager"
                  fetchPriority="high"
                />
                <div>
                  <p className={styles.kicker}>{t.kicker}</p>
                  <h1 className={styles.name}>
                    <span>{w.name}</span>
                    {lang === "en" ? null : (
                      <span className={styles.nameEn} lang="en">
                        Kazuma Watanabe
                      </span>
                    )}
                  </h1>
                </div>
              </div>
              <p className={styles.message} data-message>
                <Message text={t.message} accents={t.accents} />
              </p>
              <div className={styles.actions} data-fade>
                <More href={href(lang, "/contact")} primary track="hero">
                  {w.contact}
                </More>
                <More href={href(lang, "/cases")}>{w.seeCases}</More>
              </div>
              <ol className={styles.career} aria-label={w.timeline} data-fade>
                {careerSteps.map((step, i) => (
                  <li key={step} className={career[step].to ? undefined : styles.careerNow} style={{ "--i": i }}>
                    <span className={styles.careerYear}>{career[step].from}</span>
                    <span className={styles.careerName}>
                      {about.career[step].name}
                      {about.career[step].note ? (
                        <span className={styles.careerNote}> {about.career[step].note}</span>
                      ) : null}
                    </span>
                    <i className={styles.careerLine} aria-hidden="true" />
                    {career[step].to ? null : <span className={styles.careerNowTag}>{w.now}</span>}
                  </li>
                ))}
              </ol>
            </div>
            <p className={styles.lead} data-lead>
              <Lead text={t.lead} steps={t.steps} />
            </p>
            <div className={styles.flow} data-flow>
              <ol className={styles.steps}>
                {t.steps.map((step, i) => (
                  <li key={step} style={{ "--i": i }}>
                    <span className={styles.stepNo} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={styles.stepName} data-node={i}>
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className={styles.services} aria-labelledby="service">
          <h2 id="service" className={styles.title} data-reveal data-pin>
            <span>
              <Phrases>{w.service}</Phrases>
            </span>
          </h2>
          <ServiceCard lang={lang} n={0} name={t.consulting.name} body={t.consulting.body} cases={services[0]} />
          <ServiceCard lang={lang} n={1} name={t.development.name} body={t.development.body} cases={services[1]} />
        </section>

        <History className={styles.history} count={t.people[0].value} lang={lang}>
          <div className={styles.historyCopy}>
            <p className={styles.kicker}>{w.areaNames["ai-development"]}</p>
            <h2 className={styles.historyTitle} data-reveal>
              <span>
                <Phrases>{app.title}</Phrases>
              </span>
            </h2>
          </div>
          <div className={styles.historyStats}>
            {t.people.map((item, i) => (
              <p key={item.label} className={i ? styles.stat : `${styles.stat} ${styles.statMain}`}>
                <span className={styles.statValue}>
                  {/* 数え上げる途中の数は読み上げない。読み上げるのは、最後の数だけ */}
                  <span data-count={item.value} aria-hidden="true">
                    {item.value.toLocaleString("en-US")}
                  </span>
                  <span className="visually-hidden">{item.value.toLocaleString("en-US")}</span>
                  {item.unit ? <span className={styles.statUnit}>{item.unit}</span> : null}
                </span>
                <span className={styles.statLabel}>
                  <Phrases>{item.label}</Phrases>
                </span>
              </p>
            ))}
          </div>
          <div className={styles.historyPhone} data-history-phone>
            <Phone src={library} sizes="(max-width: 671px) 60vw, 320px" />
          </div>
        </History>

        <section className={styles.closing} aria-labelledby="closing">
          <ClosingBand
            lang={lang}
            id="closing"
            body={contact.description}
            track="closing"
            className={styles.closingBand}
            motion
          />
        </section>
      </main>
    </Page>
  );
}

// 頼めることのカードと、その下に並べる事例。上から重なっていく
const services = [
  ["data-platform", "document-reading"],
  ["demand-forecasting", "generative-ai"],
] as const satisfies readonly (readonly Slug[])[];

function ServiceCard({
  lang,
  n,
  name,
  body,
  cases,
}: {
  lang: Language;
  n: number;
  name: string;
  body: string;
  cases: readonly Slug[];
}) {
  const w = words[lang];
  return (
    <article className={styles.card} data-card style={{ "--n": n }}>
      <div className={styles.cardText}>
        <span className={styles.cardNo}>{String(n + 1).padStart(2, "0")}</span>
        <h3 className={styles.cardName}>
          <Phrases>{name}</Phrases>
        </h3>
        <p className={styles.cardBody}>
          <Phrases>{body}</Phrases>
        </p>
        <ul className={styles.cardCases}>
          {cases.map((slug) => {
            const c = caseStudy(lang, slug);
            return (
              <li key={slug}>
                <Link className={styles.caseLink} href={href(lang, `/cases/${slug}`)}>
                  <span className={styles.caseText}>
                    <span className={styles.caseTitle}>
                      <Phrases>{c.title}</Phrases>
                    </span>
                    <span className={styles.caseFacts}>
                      {c.industry ? <span>{c.industry}</span> : null}
                      <span>{w.dates(c.from, c.to)}</span>
                    </span>
                  </span>
                  <span className={styles.caseArrow} aria-hidden="true">
                    <ArrowIcon size={16} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      {/* 1つ目の事例の画面を大きく1枚。白い画面が溶けないよう、薄い青の地に影付きで置く（本人の選択、2026-12-13） */}
      <div className={styles.cardStage}>
        <Image
          className={styles.stagePhoto}
          src={caseCutout(cases[0], lang).image}
          alt=""
          sizes="(max-width: 671px) 100vw, 700px"
        />
      </div>
    </article>
  );
}

function Message({ text, accents }: { text: string; accents: string[] }) {
  const marked = new Array<boolean>(text.length).fill(false);
  for (const accent of accents) {
    const at = text.indexOf(accent);
    for (let k = at; k >= 0 && k < at + accent.length; k++) marked[k] = true;
  }
  let at = 0;
  return phrases(text).map((token, i) => {
    const word = token.trimEnd();
    const runs: { text: string; accent: boolean }[] = [];
    for (let k = 0; k < word.length; k++) {
      const accent = marked[at + k];
      const last = runs.at(-1);
      if (last && last.accent === accent) last.text += word[k];
      else runs.push({ text: word[k], accent });
    }
    at += token.length;
    return (
      <span key={i}>
        <span className={styles.word} style={{ "--i": i }}>
          {runs.map((run, k) =>
            run.accent ? (
              <em key={k} className={styles.accent}>
                {run.text}
              </em>
            ) : (
              run.text
            ),
          )}
        </span>
        {word === token ? null : " "}
      </span>
    );
  });
}

function Lead({ text, steps }: { text: string; steps: string[] }) {
  const parts: { text: string; step?: number }[] = [];
  let from = 0;
  steps.forEach((step, i) => {
    const at = text.indexOf(step, from);
    parts.push({ text: text.slice(from, at) }, { text: step, step: i });
    from = at + step.length;
  });
  parts.push({ text: text.slice(from) });
  return parts.map((part, i) => {
    if (part.step === undefined) {
      const rest = parts[i - 1]?.step === undefined ? part.text : part.text.replace(/^[、。，．,.]/, "");
      return rest ? (
        <span key={i} data-rest>
          <Phrases>{rest}</Phrases>
        </span>
      ) : null;
    }
    const mark = parts[i + 1]?.text.match(/^[、。，．,.]/)?.[0];
    const step = (
      <span className={styles.leadStep} data-step={part.step}>
        {part.text}
      </span>
    );
    return mark ? (
      <span key={i} className={styles.leadKeep}>
        {step}
        <span data-rest>{mark}</span>
      </span>
    ) : (
      <Fragment key={i}>{step}</Fragment>
    );
  });
}

function Phone({ src, sizes }: { src: StaticImageData; sizes: string }) {
  return (
    <span className={styles.phone}>
      <span className={styles.phoneScreen}>
        <Image className={styles.phoneImage} src={src} alt="" sizes={sizes} />
      </span>
    </span>
  );
}
