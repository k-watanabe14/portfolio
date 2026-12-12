import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { career, careerSteps, clientKeys, clients, content, site } from "@/lib/content";
import { isLanguage, languageInfo, languages, origin, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Phrases } from "../_components/phrases";
import { ExternalArrow, More, Page, Text, href } from "../_components/site";
import { AboutMotion } from "./about-motion";
import portrait from "@/public/images/portrait.jpg";
import portraitWide from "@/public/images/portrait-wide.jpg";
import triathlonRun from "@/public/images/triathlon-run.jpg";
import triathlonSwim from "@/public/images/triathlon-swim.jpg";
import triathlon from "@/public/images/triathlon.jpg";
import travelRiver from "@/public/images/travel-river.jpg";
import travelSea from "@/public/images/travel-sea.jpg";
import travel from "@/public/images/travel.jpg";
import bookclub from "@/public/images/bookclub.jpg";
import logo from "@/public/images/hontabi/logo.png";
import ui from "../_components/site.module.css";
import styles from "./page.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const { role, story } = content(lang).about;
  return pageMetadata(lang, "/about", [words[lang].about], `${role}${languageInfo[lang].sentenceGap}${story}`);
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
  const { home, about: t } = content(lang);
  const periods = careerSteps.map((step) => {
    const { from, to } = career[step];
    return { key: step, ...t.career[step], years: `${from}–${to ?? ""}`, current: !to };
  });
  const order = (i: number) => ({ "--i": i });

  return (
    <Page lang={lang} path="/about">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(lang) }} />
      <main className={styles.about} data-about>
        <AboutMotion />

        {/* 右の縦長の写真が、スクロールで画面いっぱいに広がり、空いた側に紹介の続きが入る */}
        <section className={styles.hero} data-p="pin">
          <div className={styles.stage}>
            <div className={styles.lead}>
              <h1 className={styles.title}>{w.name}</h1>
            </div>
            <figure className={styles.frame}>
              <Image src={portraitWide} alt={home.portraitAlt} sizes="100vw" loading="eager" fetchPriority="high" />
            </figure>
            <div className={styles.story}>
              <p>
                <Phrases>{t.story}</Phrases>
              </p>
              <More href={site.note} lang={lang}>
                {t.note}
              </More>
            </div>
          </div>
        </section>

        {/* 1社を1行にする。行の線は、スクロールに合わせて左から引かれる */}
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
            <ol className={styles.rows}>
              {periods.map((p, i) => (
                <li
                  key={p.key}
                  className={p.current ? styles.now : undefined}
                  style={order(i)}
                  data-step={p.key}
                  data-reveal
                >
                  <p className={styles.years}>{p.years}</p>
                  <h3 className={styles.name}>
                    <span className={styles.mask}>
                      <span>
                        <Phrases>{p.name}</Phrases>
                        {p.note ? <span className={styles.note}> {p.note}</span> : null}
                      </span>
                    </span>
                  </h3>
                  <p className={styles.role}>
                    <Phrases>{p.role}</Phrases>
                  </p>
                  {p.current ? (
                    <ul className={styles.clients}>
                      {clientKeys.map((key) => (
                        <li key={key}>
                          {t.clients[key].name}
                          <span className={styles.clientYears}>{`${clients[key].from}–${clients[key].to ?? ""}`}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
            {/* 学歴と資格は、経歴の下に同じ幅の2列で並べ、年と名前の頭をそろえる */}
            <div className={styles.facts} data-reveal>
              {[
                { label: w.school, items: t.school },
                { label: w.exams, items: t.exams },
              ].map(({ label, items }) => (
                <div key={label} className={styles.fact}>
                  <h3 className={styles.factLabel}>
                    <Phrases>{label}</Phrases>
                  </h3>
                  <ul className={styles.factList}>
                    {items.map((item) => (
                      <li key={item.name}>
                        <span className={styles.factYear}>{item.year}</span>
                        <Phrases>{item.name}</Phrases>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 読書会の写真が枠の中で動き、輪がスクロールに合わせて回る */}
        <section className={styles.club} data-p="pass" aria-labelledby="bookclub">
          <div className={`${ui.wrap} ${styles.clubGrid}`}>
            <div className={styles.pic} data-reveal>
              <div className={styles.photo}>
                <Image src={bookclub} alt={t.bookclub.alt} sizes="(max-width: 1055px) 100vw, 600px" />
              </div>
              <div className={styles.ring} aria-hidden="true">
                <svg className={styles.ringText} viewBox="0 0 100 100">
                  <defs>
                    <path id="ring" d={ring} />
                  </defs>
                  <text fontSize="8.4">
                    <textPath href="#ring" textLength="252" lengthAdjust="spacing">
                      {t.bookclub.ring}
                    </textPath>
                  </text>
                </svg>
                <Image className={styles.logo} src={logo} alt="" sizes="104px" />
              </div>
            </div>
            <div>
              <h2 id="bookclub" className={styles.h2} data-reveal>
                <Phrases>{t.bookclub.lead}</Phrases>
              </h2>
              <p className={styles.body} data-reveal>
                <Phrases>{t.bookclub.body}</Phrases>
              </p>
              <a
                className={`${styles.pill} ${styles.clubLink}`}
                href={site.hontotabibito}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.bookclub.link}
                <span className="visually-hidden">{w.external}</span>
                <ExternalArrow />
              </a>
            </div>
          </div>
        </section>

        {/* 趣味。組（トライアスロン、旅）ごとに場面を止め、見出しと説明の横へ、焼いた写真3枚が回りながら飛んできて机に落ちる */}
        <section className={styles.hobbies} aria-labelledby="hobbies">
          <h2 id="hobbies" className="visually-hidden">
            {w.hobbies}
          </h2>
          {[
            {
              key: "triathlon",
              text: t.triathlon,
              photos: [
                { key: "swim", image: triathlonSwim, ...t.triathlonSwim },
                { key: "bike", image: triathlon, ...t.triathlon },
                { key: "run", image: triathlonRun, ...t.triathlonRun },
              ],
            },
            {
              key: "travel",
              text: t.travel,
              photos: [
                { key: "valley", image: travel, ...t.travel },
                { key: "sea", image: travelSea, ...t.travelSea },
                { key: "river", image: travelRiver, ...t.travelRiver },
              ],
            },
          ].map((group) => (
            <div key={group.key} className={styles.scene} data-p="pin">
              <div className={styles.desk}>
                <div className={`${ui.wrap} ${styles.table}`}>
                  <div className={styles.groupText}>
                    <h3>{group.text.lead}</h3>
                    <p>
                      <Phrases>{group.text.body}</Phrases>
                    </p>
                  </div>
                  {group.photos.map((photo, i) => (
                    <figure key={photo.key} className={styles.print} data-i={i}>
                      <Image src={photo.image} alt={photo.alt} sizes="(max-width: 671px) 60vw, 360px" />
                      <figcaption>{photo.label}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          ))}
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
              <a className={styles.pill} href={site.linkedin} target="_blank" rel="noopener noreferrer">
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
