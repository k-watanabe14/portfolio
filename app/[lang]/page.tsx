import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { CSSProperties } from "react";
import { areas, career, careerSteps, caseStudy, content, type Area, type Slug } from "@/lib/content";
import { isLanguage } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { photoFor } from "./_components/case-photo";
import { History } from "./_components/history";
import { ArrowIcon } from "./_components/icons";
import { Phrases, phrases } from "./_components/phrases";
import { More, Page, href } from "./_components/site";
import { TopMotion } from "./_components/top-motion";
import portrait from "@/public/images/portrait.jpg";
import appMap from "@/public/images/hontabi/map-phone.jpg";
import library from "@/public/images/hontabi/library.jpg";
import map from "@/public/images/hontabi/map.jpg";
import ui from "./_components/site.module.css";
import styles from "./page.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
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
                  <li
                    key={step}
                    className={career[step].to ? undefined : styles.careerNow}
                    style={{ "--i": i } as CSSProperties}
                  >
                    <span className={styles.careerYear}>
                      {career[step].from}
                    </span>
                    <span className={styles.careerName}>
                      {about.career[step].name}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <p className={styles.lead} data-lead>
              <Lead text={t.lead} steps={t.steps} />
            </p>
            <div className={styles.flow} data-flow>
              <p className={`${styles.zone} ${styles.zoneMain}`} data-zone>
                <span>{t.consulting.name}</span>
              </p>
              <p className={`${styles.zone} ${styles.zoneSub}`} data-zone>
                <span>{t.development.name}</span>
              </p>
              <ol className={styles.steps}>
                {t.steps.map((step, i) => (
                  <li key={step}>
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
          <h2 id="service" className={styles.title} data-reveal>
            <span>
              <Phrases>{w.service}</Phrases>
            </span>
          </h2>
          <article
            className={`${styles.card} ${styles.cardMain}`}
            data-card
            style={{ "--n": 0 } as CSSProperties}
          >
            <div className={styles.cardText}>
              <span className={styles.cardNo}>01</span>
              <h3 className={styles.cardName}>
                <Phrases>{t.consulting.name}</Phrases>
              </h3>
              <p className={styles.cardBody}>
                <Phrases>{t.consulting.body}</Phrases>
              </p>
            </div>
            <ul className={styles.cardCases}>
              {(["document-reading", "data-platform"] as const).map((slug) => (
                <li key={slug}>
                  <Link
                    className={styles.caseLink}
                    href={href(lang, `/cases/${slug}`)}
                  >
                    <Image
                      className={styles.casePhoto}
                      src={photoFor(slug)}
                      alt=""
                      sizes="(max-width: 671px) 100vw, 640px"
                      data-drift
                    />
                    <CaseTitle>{caseStudy(lang, slug).title}</CaseTitle>
                  </Link>
                </li>
              ))}
            </ul>
          </article>
          <article
            className={styles.card}
            data-card
            style={{ "--n": 1 } as CSSProperties}
          >
            <div className={styles.cardText}>
              <span className={styles.cardNo}>02</span>
              <h3 className={styles.cardName}>
                <Phrases>{t.development.name}</Phrases>
              </h3>
              <p className={styles.cardBody}>
                <Phrases>{t.development.body}</Phrases>
              </p>
            </div>
            <ul className={styles.cardCases}>
              <li>
                <Link
                  className={`${styles.caseLink} ${styles.duo}`}
                  href={href(lang, "/cases/hontabi")}
                >
                  <span className={styles.duoPhone} data-float="16">
                    <Phone src={library} sizes="200px" />
                  </span>
                  <span
                    className={`${styles.duoPhone} ${styles.duoLow}`}
                    data-float="40"
                  >
                    <Phone src={map} sizes="200px" />
                  </span>
                  <CaseTitle>{app.title}</CaseTitle>
                </Link>
              </li>
            </ul>
          </article>
        </section>

        <History className={styles.history} screen={library.src} count={t.people[0].value} lang={lang}>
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
                  <span data-count={item.value}>{item.value.toLocaleString("en-US")}</span>
                  {item.unit ? <span className={styles.statUnit}>{item.unit}</span> : null}
                </span>
                <span className={styles.statLabel}>
                  <Phrases>{item.label}</Phrases>
                </span>
              </p>
            ))}
            <More href={href(lang, "/cases/hontabi")}>{w.seeCases}</More>
          </div>
          <div className={styles.historyPhone} data-history-phone>
            <Phone src={library} sizes="(max-width: 671px) 60vw, 320px" />
          </div>
        </History>

        <section className={styles.areas} aria-labelledby="areas">
          <h2 id="areas" className={styles.title} data-reveal>
            <span>
              <Phrases>{w.areas}</Phrases>
            </span>
          </h2>
          <div className={styles.areaTrack} data-area-track>
            <div className={styles.areaGrid} data-area-grid>
              <ol className={styles.areaList}>
                {areas.map((area, i) => (
                  <li
                    key={area}
                    className={styles.areaItem}
                    data-area={i}
                    data-on={i === 0 ? "" : undefined}
                  >
                    <Link
                      className={styles.areaLink}
                      href={`${href(lang, "/cases")}?area=${area}`}
                    >
                      <span className={styles.areaIndex}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className={styles.areaName}>
                        {w.areaNames[area]}
                      </span>
                      <span className={styles.areaArrow} aria-hidden="true">
                        <ArrowIcon size={20} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
              <div className={styles.areaPhotos} aria-hidden="true">
                {areas.map((area, i) => (
                  <Image
                    key={area}
                    className={styles.areaPhoto}
                    src={areaPhoto(area)}
                    alt=""
                    sizes="(max-width: 671px) 100vw, 480px"
                    fill
                    data-area-photo={i}
                    data-on={i === 0 ? "" : undefined}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className={ui.bandMore}>
            <More href={href(lang, "/cases")}>{w.cases}</More>
          </div>
        </section>

        <section className={styles.closing} aria-labelledby="closing">
          <div className={styles.closingBand} data-band>
            <Image
              className={styles.closingPhoto}
              src={portrait}
              alt=""
              sizes="112px"
            />
            <div>
              <h2 id="closing" className={styles.closingTitle}>
                {w.contact}
              </h2>
              <p className={styles.closingBody}>
                <Phrases>{contact.description}</Phrases>
              </p>
            </div>
            <More href={href(lang, "/contact")} primary track="closing">
              {w.contact}
            </More>
          </div>
        </section>
      </main>
    </Page>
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
        <span className={styles.word} style={{ "--i": i } as CSSProperties}>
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
  return parts.map((part, i) =>
    part.step === undefined ? (
      <span key={i} data-rest>
        <Phrases>{part.text}</Phrases>
      </span>
    ) : (
      <span key={i} className={styles.leadStep} data-step={part.step}>
        {part.text}
      </span>
    ),
  );
}

function CaseTitle({ children }: { children: string }) {
  return (
    <>
      <span className={styles.caseTitle}>
        <Phrases>{children}</Phrases>
      </span>
      <span className={styles.caseArrow} aria-hidden="true">
        <ArrowIcon size={16} />
      </span>
    </>
  );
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

const areaPhotos: Record<Area, Slug> = {
  forecasting: "order-recommendation",
  language: "document-analysis",
  vision: "occupancy",
  optimization: "seating",
  "generative-ai": "generative-ai",
  "ai-development": "hontabi",
};

function areaPhoto(area: Area) {
  return area === "ai-development" ? appMap : photoFor(areaPhotos[area]);
}
