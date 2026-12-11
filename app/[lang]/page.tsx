import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { areas, career, careerSteps, caseStudy, content, type Area, type Slug } from "@/lib/content";
import { isLanguage, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { photoFor } from "./_components/case-photo";
import { AreaIcon, ArrowIcon, CodeIcon, CompassIcon } from "./_components/icons";
import { Phrases } from "./_components/phrases";
import { Heading, More, Page, href } from "./_components/site";
import portrait from "@/public/images/portrait.jpg";
import appMap from "@/public/images/hontabi/map-phone.jpg";
import appPhones from "@/public/images/hontabi/phones-wide.jpg";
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
            <p className={styles.heroMessage}>
              <Phrases>{t.message}</Phrases>
            </p>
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
          <ol className={styles.career} aria-label={w.timeline}>
            {careerSteps.map((step) => (
              <li key={step} className={career[step].to ? undefined : styles.careerNow}>
                <span className={styles.careerYear}>{career[step].from}</span>
                <span className={styles.careerName}>{about.career[step].name}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.band}>
          <Heading>{w.service}</Heading>
          <div className={styles.services}>
            <div className={`${styles.serviceCard} ${styles.serviceMain}`}>
              <span className={styles.serviceIcon}>
                <CompassIcon size={26} />
              </span>
              <h3 className={styles.serviceName}>
                <Phrases>{t.consulting.name}</Phrases>
              </h3>
              <p className={styles.serviceBody}>{t.consulting.body}</p>
              <ul className={styles.serviceCases}>
                {consultingCases.map((slug) => (
                  <ServiceCase key={slug} lang={lang} slug={slug} />
                ))}
              </ul>
            </div>
            <div className={styles.serviceCard}>
              <span className={styles.serviceIcon}>
                <CodeIcon size={26} />
              </span>
              <h3 className={styles.serviceName}>
                <Phrases>{t.development.name}</Phrases>
              </h3>
              <p className={styles.serviceBody}>{t.development.body}</p>
              <ul className={`${styles.serviceCases} ${styles.serviceCasesOne}`}>
                <ServiceCase lang={lang} slug="hontabi" photo={appPhones} />
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.panel}>
          <Heading>{w.areas}</Heading>
          <ul className={styles.areaTiles}>
            {areas.map((area) => (
              <li key={area}>
                <Link className={styles.areaTile} href={`${href(lang, "/cases")}?area=${area}`}>
                  <Image src={areaPhoto(area)} alt="" sizes="(max-width: 671px) 50vw, 360px" fill />
                  <span className={styles.areaArrow} aria-hidden="true">
                    <ArrowIcon size={16} />
                  </span>
                  <span className={styles.areaText}>
                    <span className={styles.areaName}>
                      <AreaIcon area={area} size={20} />
                      {w.areaNames[area]}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className={ui.bandMore}>
            <More href={href(lang, "/cases")}>{w.cases}</More>
          </div>
        </section>

        <section className={styles.closing}>
          <div className={styles.closingBand}>
            <Image className={styles.closingPhoto} src={portrait} alt="" sizes="96px" />
            <div>
              <h2 className={styles.closingTitle}>{w.contact}</h2>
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

const consultingCases: Slug[] = ["document-reading", "data-platform"];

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

function ServiceCase({ lang, slug, photo }: { lang: Language; slug: Slug; photo?: StaticImageData }) {
  const c = caseStudy(lang, slug);
  return (
    <li>
      <Link className={styles.serviceCase} href={href(lang, `/cases/${slug}`)}>
        <span className={styles.serviceCasePhoto}>
          <Image src={photo ?? photoFor(slug)} alt="" sizes="(max-width: 671px) 100vw, 320px" />
        </span>
        {c.title}
      </Link>
    </li>
  );
}
