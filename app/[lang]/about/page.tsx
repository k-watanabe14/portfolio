import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { career, careerSteps, clientKeys, clients, content, site } from "@/lib/content";
import { isLanguage, languages, origin, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Phrases } from "../_components/phrases";
import { ExternalArrow, More, Page, Text, href } from "../_components/site";
import { AboutMotion } from "./about-motion";
import portrait from "@/public/images/portrait.jpg";
import portraitWide from "@/public/images/portrait-wide.jpg";
import triathlon from "@/public/images/triathlon.jpg";
import travel from "@/public/images/travel.jpg";
import bookclub from "@/public/images/bookclub.jpg";
import library from "@/public/images/hontabi/library.jpg";
import ui from "../_components/site.module.css";
import styles from "./page.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const { role, story } = content(lang).about;
  return pageMetadata(lang, "/about", [words[lang].about], `${role}${lang === "ja" ? "" : " "}${story}`);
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

// 輪の文字を沿わせる円（中心 50,50、半径 41）
const ring = "M50,50 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0";

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const w = words[lang];
  const { home, about: t, contact } = content(lang);
  const number = new Intl.NumberFormat(lang);
  const periods = careerSteps.map((step) => {
    const { from, to } = career[step];
    return { key: step, ...t.career[step], years: `${from}–${to ?? ""}`, current: !to };
  });
  const order = (i: number) => ({ "--i": i }) as CSSProperties;

  return (
    <Page lang={lang} path="/about">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(lang) }} />
      <main className={styles.about} data-about>
        <AboutMotion />

        {/* 右の縦長の写真が、スクロールで画面いっぱいに広がり、空いた側に紹介の続きが入る */}
        <section className={styles.hero} data-p="pin">
          <div className={styles.stage}>
            <div className={styles.lead}>
              <h1 className={styles.kicker}>
                {w.name} — {home.kicker}
              </h1>
              <p className={styles.title}>
                <Phrases>{home.message}</Phrases>
              </p>
              <p className={styles.role}>
                <Phrases>{t.role}</Phrases>
              </p>
            </div>
            <figure className={styles.frame}>
              <Image src={portraitWide} alt={home.portraitAlt} sizes="100vw" loading="eager" fetchPriority="high" />
            </figure>
            <div className={styles.story}>
              <p>
                <Phrases>{t.story}</Phrases>
              </p>
              <p className={styles.hometown}>{t.hometown}</p>
              <More href={site.note} lang={lang}>
                {t.note}
              </More>
            </div>
          </div>
        </section>

        {/* 4つの列を1本の線がつなぎ、スクロールに合わせて伸びる */}
        <section className={styles.career} data-p="pass" aria-labelledby="timeline">
          <div className={ui.wrap}>
            <h2 id="timeline" className={styles.h2} data-reveal>
              <Phrases>{w.timeline}</Phrases>
              <span className={styles.dots} aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <i key={i} style={order(i)}>
                    .
                  </i>
                ))}
              </span>
            </h2>
            <ol className={styles.steps}>
              {periods.map((p, i) => (
                <li key={p.key} className={p.current ? styles.now : undefined} style={order(i)} data-reveal>
                  <p className={styles.years}>{p.years}</p>
                  <h3 className={styles.name}>
                    <span className={styles.mask}>
                      <span>
                        <Phrases>{p.name}</Phrases>
                      </span>
                    </span>
                  </h3>
                  <ul className={styles.points}>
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
                          <span className={styles.clientMeta}>
                            {`${clients[key].from}–${clients[key].to ?? ""}`} · {t.clients[key].role}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
            <div className={styles.linkedin} data-reveal>
              <More href={site.linkedin} lang={lang}>
                LinkedIn
              </More>
            </div>
          </div>
        </section>

        {/* 読書会の写真とアプリの画面が、別々の速さで動く */}
        <section className={styles.club} data-p="pass" aria-labelledby="bookclub">
          <div className={`${ui.wrap} ${styles.clubGrid}`}>
            <div className={styles.pic} data-reveal>
              <div className={styles.photo}>
                <Image src={bookclub} alt={t.bookclub.alt} sizes="(max-width: 1055px) 100vw, 600px" />
              </div>
              <div className={styles.ring} aria-hidden="true">
                <svg viewBox="0 0 100 100">
                  <defs>
                    <path id="ring" d={ring} />
                  </defs>
                  <text fontSize="8.4">
                    <textPath href="#ring" textLength="252" lengthAdjust="spacing">
                      {t.bookclub.ring}
                    </textPath>
                  </text>
                </svg>
                <span className={styles.badge}>
                  {t.bookclub.badge.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </span>
              </div>
              <span className={styles.phone}>
                <Image src={library} alt="" sizes="220px" />
              </span>
            </div>
            <div>
              <h2 id="bookclub" className={styles.h2} data-reveal>
                <Phrases>{t.bookclub.lead}</Phrases>
              </h2>
              <p className={styles.body} data-reveal>
                <Phrases>{t.bookclub.body}</Phrases>
              </p>
              <dl className={styles.counts} data-reveal>
                {home.people.map((n, i) => (
                  <div key={n.label}>
                    <dt>{t.bookclub.counts[i]}</dt>
                    <dd>
                      <span data-count={n.value}>{number.format(n.value)}</span>
                      {n.unit ? <small>{n.unit}</small> : null}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className={styles.asOf}>{t.bookclub.asOf}</p>
              <More href={site.hontotabibito} lang={lang}>
                {t.bookclub.link}
              </More>
            </div>
          </div>
        </section>

        {/* 写真2枚が、別々の速さで動く */}
        <section className={`${ui.wrap} ${styles.life}`} data-p="pass" aria-labelledby="person">
          <h2 id="person" className="visually-hidden">
            {w.person}
          </h2>
          <figure className={`${styles.shot} ${styles.tall}`} data-reveal>
            <div className={styles.shotPhoto}>
              <Image src={triathlon} alt={t.triathlon.alt} sizes="(max-width: 1055px) 100vw, 440px" />
            </div>
            <figcaption>
              <span>{t.triathlon.lead}</span>
              <span className={styles.caption}>{t.triathlon.body}</span>
            </figcaption>
          </figure>
          <figure className={`${styles.shot} ${styles.wide}`} data-reveal>
            <div className={styles.shotPhoto}>
              <Image src={travel} alt={t.travel.alt} sizes="(max-width: 1055px) 100vw, 640px" />
            </div>
            <figcaption>
              <span>{t.travel.lead}</span>
              <span className={styles.caption}>{t.travel.body}</span>
            </figcaption>
          </figure>
        </section>

        {/* 黒い面の上の丸みが、近づくと平らになる */}
        <section className={styles.cta} data-p="pass" aria-labelledby="about-contact">
          <div className={ui.wrap}>
            <div className={styles.ctaHead} data-reveal>
              <Image className={styles.avatar} src={portrait} alt="" sizes="76px" />
              <h2 id="about-contact" className={styles.ctaTitle}>
                <Phrases>{w.contactLead}</Phrases>
              </h2>
            </div>
            <p className={styles.ctaBody}>
              <Phrases>{contact.description}</Phrases>
            </p>
            <div className={styles.rule}>
              <Link
                className={styles.round}
                href={href(lang, "/contact")}
                data-magnet
                data-track="contact-click"
                data-track-place="about"
              >
                {w.contact}
              </Link>
            </div>
            <div className={styles.pills}>
              <a className={styles.pill} href={`mailto:${site.email}`}>
                {site.email}
              </a>
              <a className={styles.pill} href={site.linkedin}>
                LinkedIn
                <span className="visually-hidden">{w.external}</span>
                <ExternalArrow />
              </a>
            </div>
          </div>
        </section>
      </main>
    </Page>
  );
}
