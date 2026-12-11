import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { career, careerSteps, clientKeys, clients, content, site, skillGroups, skills } from "@/lib/content";
import { isLanguage, languages, origin, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { ExamIcon, HomeIcon, SchoolIcon, SkillIcon } from "../_components/icons";
import { Phrases } from "../_components/phrases";
import { More, Page, PageTitle, Text } from "../_components/site";
import portrait from "@/public/images/portrait.jpg";
import triathlon from "@/public/images/triathlon.jpg";
import travel from "@/public/images/travel.jpg";
import bookclub from "@/public/images/bookclub.jpg";
import ui from "../_components/site.module.css";
import styles from "./page.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return pageMetadata(lang, "/about", [words[lang].about], content(lang).about.lead);
}

function jsonLd(lang: Language) {
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${origin}/${lang}/about`,
    mainEntity: {
      "@type": "Person",
      name: words[lang].name,
      alternateName: languages.filter((l) => l !== lang).map((l) => words[l].name),
      description: content(lang).home.kicker,
      image: `${origin}/images/portrait.jpg`,
      sameAs: [site.linkedin],
    },
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const w = words[lang];
  const { home, about: t } = content(lang);
  const periods = careerSteps.map((step) => {
    const { from, to } = career[step];
    return { key: step, ...t.career[step], years: `${from}–${to ?? ""}`, current: !to };
  });

  return (
    <Page lang={lang} path="/about">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(lang) }} />
      <main className={`${ui.wrap} ${styles.page} ${ui.page}`}>
        <PageTitle>{w.about}</PageTitle>

        <section className={styles.aboutIntro}>
          <figure className={styles.aboutPhoto}>
            <Image src={portrait} alt={home.portraitAlt} sizes="(max-width: 1055px) 100vw, 480px" loading="eager" fetchPriority="high" />
          </figure>
          <div className={styles.aboutText}>
            <p className={`${styles.lead} ${ui.lead}`}>
              <Phrases>{t.lead}</Phrases>
            </p>
            <div className={`${styles.mores} ${ui.mores}`}>
              <More href={site.note} lang={lang}>
                {t.note}
              </More>
              <More href={site.linkedin} lang={lang}>
                LinkedIn
              </More>
            </div>
          </div>
        </section>

        <div className={styles.career}>
          <section className={styles.aboutSection} aria-labelledby="timeline">
            <h2 id="timeline" className={ui.sectionH2}>
              <Phrases>{w.timeline}</Phrases>
            </h2>
            <ol className={styles.tl}>
              {periods.map((p) => (
                <li key={p.key} className={p.current ? styles.tlNow : undefined}>
                  <p className={styles.tlYears}>{p.years}</p>
                  <h3 className={styles.tlName}>
                    <Phrases>{p.name}</Phrases>
                  </h3>
                  <ul className={styles.tlPoints}>
                    {p.points.map((point) => (
                      <li key={point}>
                        <Text>{point}</Text>
                      </li>
                    ))}
                  </ul>
                  {p.current ? (
                    <ul className={styles.clients}>
                      {clientKeys.map((key) => (
                        <li key={key}>
                          <span className={styles.clientName}>{t.clients[key].name}</span>
                          <span className={styles.clientYears}>{`${clients[key].from}–${clients[key].to ?? ""}`}</span>
                          <span className={styles.clientRole}>{t.clients[key].role}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.aboutSection} aria-labelledby="education">
            <h2 id="education" className={ui.sectionH2}>
              <Phrases>{w.education}</Phrases>
            </h2>
            <div className={styles.tiles}>
              <div className={styles.tile}>
                <h3 className={styles.tileHead}>
                  <SchoolIcon size={20} />
                  <Phrases>{w.school}</Phrases>
                </h3>
                <dl className={styles.years}>
                  {t.school.map((item) => (
                    <div key={item.name}>
                      <dt>{item.year}</dt>
                      <dd>
                        {item.name}
                        {item.note ? <span className={styles.yearNote}>{item.note}</span> : null}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className={styles.tile}>
                <h3 className={styles.tileHead}>
                  <ExamIcon size={20} />
                  <Phrases>{w.exams}</Phrases>
                </h3>
                <dl className={styles.years}>
                  {t.exams.map((item) => (
                    <div key={item.name}>
                      <dt>{item.year}</dt>
                      <dd>{item.name}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>
        </div>

        <section className={styles.aboutSection} aria-labelledby="technologies">
          <h2 id="technologies" className={ui.sectionH2}>
            <Phrases>{w.skills}</Phrases>
          </h2>
          <p className={styles.sectionSub}>{t.skillsLead}</p>
          <div className={`${styles.tiles} ${styles.skillTiles}`}>
            {skillGroups.map((group) => (
              <div key={group} className={styles.tile}>
                <h3 className={styles.tileHead}>
                  <SkillIcon group={group} size={20} />
                  <Phrases>{w.skillGroups[group]}</Phrases>
                </h3>
                <ul className={styles.chips}>
                  {skills[group].map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.aboutSection} aria-labelledby="person">
          <h2 id="person" className={ui.sectionH2}>
            <Phrases>{w.person}</Phrases>
          </h2>
          <p className={`${styles.sectionSub} ${styles.hometown}`}>
            <HomeIcon size={18} />
            {t.hometown}
          </p>
          <div className={styles.personTiles}>
            <figure className={`${styles.photoTile} ${styles.bookTile}`}>
              <Image src={bookclub} alt={t.bookclub.alt} sizes="(max-width: 1055px) 100vw, 720px" />
              <figcaption className={styles.glass}>
                <strong>{t.bookclub.lead}</strong>
                <span>{t.bookclub.body}</span>
                <More href={site.hontotabibito} lang={lang}>
                  {t.bookclub.link}
                </More>
              </figcaption>
            </figure>
            <figure className={styles.photoTile}>
              <Image src={triathlon} alt={t.triathlon.alt} sizes="(max-width: 1055px) 50vw, 360px" />
              <figcaption className={styles.glass}>
                <strong>{t.triathlon.lead}</strong>
                <span>{t.triathlon.body}</span>
              </figcaption>
            </figure>
            <figure className={`${styles.photoTile} ${styles.travelTile}`}>
              <Image src={travel} alt={t.travel.alt} sizes="(max-width: 1055px) 50vw, 360px" />
              <figcaption className={styles.glass}>
                <strong>{t.travel.lead}</strong>
                <span>{t.travel.body}</span>
              </figcaption>
            </figure>
          </div>
        </section>
      </main>
    </Page>
  );
}
