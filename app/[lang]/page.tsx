import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { content, site } from "@/lib/content";
import { isLanguage } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Coverage } from "./_components/coverage";
import { Heading, More, Page, href } from "./_components/site";
import portrait from "@/public/images/portrait.jpg";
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
  const t = content(lang).home;

  return (
    <Page lang={lang} path="">
      <main>
        <section className={styles.hero}>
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
            <p className={styles.heroMessage}>{t.message}</p>
            <p className={ui.lead}>{t.lead}</p>
            <div className={styles.actions}>
              <More href={href(lang, "/contact")} primary track="hero">
                {w.contact}
              </More>
              <More href={href(lang, "/cases")}>{w.seeCases}</More>
            </div>
          </div>
          <div className={styles.heroPhoto}>
            <Image src={portrait} alt={t.portraitAlt} loading="eager" fetchPriority="high" sizes="(max-width: 1055px) 128px, 320px" />
          </div>
        </section>

        <section className={styles.band}>
          <Heading>{w.service}</Heading>
          <div className={styles.service}>
            <ol className={`${styles.serviceSteps} ${styles.phases}`}>
              {t.steps.map((step) => (
                <li key={step} className={styles.on}>
                  {step}
                </li>
              ))}
            </ol>
            <div className={`${styles.serviceLane} ${styles.serviceMain}`}>
              <h3 className={styles.serviceBar}>{t.consulting.name}</h3>
              <p>{t.consulting.body}</p>
            </div>
            <div className={`${styles.serviceLane} ${styles.serviceSub}`}>
              <h3 className={styles.serviceBar}>{t.development.name}</h3>
              <p>{t.development.body}</p>
            </div>
          </div>
        </section>

        <section className={styles.panel}>
          <Heading>{w.areas}</Heading>
          <div className={styles.topCases}>
            <p className={styles.topCasesLead}>{t.areasLead}</p>
            <Coverage lang={lang} />
          </div>
          <div className={ui.bandMore}>
            <More href={href(lang, "/cases")}>{w.cases}</More>
          </div>
        </section>

        <section className={styles.profile}>
          <Heading>{w.timeline}</Heading>
          <div className={styles.profileBody}>
            <div>
              <p className={styles.prose}>{t.profile}</p>
              <div className={ui.mores}>
                <More href={href(lang, "/about")}>{w.about}</More>
                <More href={site.linkedin} lang={lang}>
                  LinkedIn
                </More>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Page>
  );
}
