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

// 趣味の場面の段。0 は「趣味」の見出し。組ごとに3段あり、1段ごとに、スクロールに合わせて人がコースを1区間進むか、飛行機が次の点まで飛ぶ。
// その区間の写真が1枚重なる（トライアスロンは区間に入ったとき、旅は着いたとき）
const hobbyGroups = [
  {
    key: "triathlon",
    from: 1,
    to: 3,
    photos: [
      { key: "triathlonSwim", image: triathlonSwim },
      { key: "triathlon", image: triathlon },
      { key: "triathlonRun", image: triathlonRun },
    ],
  },
  {
    key: "travel",
    from: 4,
    to: 6,
    photos: [
      { key: "travel", image: travel },
      { key: "travelSea", image: travelSea },
      { key: "travelRiver", image: travelRiver },
    ],
  },
] as const;
const hobbySteps = 7;
const stepVars = (v: { from?: number; to?: number; at?: number; k?: number }) =>
  Object.fromEntries(Object.entries(v).flatMap(([k, n]) => (typeof n === "number" ? [[`--${k}`, n]] : [])));

// コースを進む3人（右向き）。頭は塗り、手足は線で描く。泳ぐ人は、体が波の高さに来るよう下に寄せて描く
const legs = [
  {
    key: "swim",
    figure: (
      <>
        <circle className={styles.head} cx="35" cy="37" r="3.6" />
        <path d="M6 40 L29 38 M6 40 L2 37 M26 37.5 Q33 18 45 36" />
      </>
    ),
  },
  {
    key: "bike",
    figure: (
      <>
        <circle cx="11" cy="35" r="7.5" />
        <circle cx="37" cy="35" r="7.5" />
        <circle className={styles.head} cx="31" cy="7" r="3.4" />
        <path d="M11 35 L18 24 L31 24 L37 35 M18 24 L23 35 L11 35 M31 24 L30 20 L33 20 M18 21 L27 12 L31 20 M18 21 L27 27 L23 34" />
      </>
    ),
  },
  {
    key: "run",
    figure: (
      <>
        <circle className={styles.head} cx="30" cy="8" r="3.6" />
        <path d="M27.5 14 L22 26 M27 16 L33 21 L37 17 M27 16 L20 19 L17 14 M22 26 L30 31 L28 40 M22 26 L18 34 L11 35" />
      </>
    ),
  },
];

// 上から見た飛行機（右向き）
const plane =
  "M45 24c0-1.5-1.7-2.6-3.7-2.6H30.5L20 5h-4.4l5.3 16.4H10.6L7.2 16H3.4l2.2 8-2.2 8h3.8l3.4-5.4h10.3L15.6 43H20l10.5-16.4h10.8c2 0 3.7-1.1 3.7-2.6z";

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
        <section className={styles.hobbies} aria-labelledby="hobbies" data-p="pin" data-steps={hobbySteps}>
          <div className={styles.hobStage}>
            <h2 id="hobbies" className={styles.hobTitle}>
              <span>{w.hobbies}</span>
            </h2>
            <ol className={styles.hobIndex} aria-hidden="true">
              {hobbyGroups.map((group, i) => (
                <li key={group.key} style={stepVars(group)}>
                  <span>{`0${i + 1}`}</span>
                  {t[group.key].lead}
                </li>
              ))}
            </ol>
            {hobbyGroups.map((group) => (
              <article key={group.key} className={styles.chapter} data-kind={group.key} style={stepVars(group)}>
                <h3 className={styles.chTitle}>
                  <span>{t[group.key].lead}</span>
                </h3>
                {group.key === "triathlon" ? (
                  <div className={styles.course} aria-hidden="true">
                    {legs.map((leg, k) => (
                      <div key={leg.key} className={styles.leg} data-leg={leg.key} style={stepVars({ k })}>
                        {leg.key === "swim" ? (
                          <svg className={styles.line} width="100%" height="12">
                            <defs>
                              <pattern id="hobby-wave" width="16" height="12" patternUnits="userSpaceOnUse">
                                <path d="M0 6 Q4 0 8 6 T16 6" />
                              </pattern>
                            </defs>
                            <rect width="100%" height="12" fill="url(#hobby-wave)" />
                          </svg>
                        ) : (
                          <span className={styles.line} />
                        )}
                        <svg className={styles.who} viewBox="0 0 48 48">
                          {leg.figure}
                        </svg>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.course} aria-hidden="true">
                    {group.photos.map((photo, k) => (
                      <div key={photo.key} className={styles.leg} data-leg="hop" style={stepVars({ k })}>
                        <svg className={styles.line} viewBox="0 0 100 100" preserveAspectRatio="none">
                          <path d="M0 100 Q50 -100 100 100" />
                        </svg>
                        <svg className={styles.who} viewBox="0 0 48 48">
                          <path d={plane} />
                        </svg>
                      </div>
                    ))}
                  </div>
                )}
                <div className={styles.stack}>
                  {group.photos.map((photo, j) => (
                    <figure key={photo.key} className={styles.shot} data-i={j} style={stepVars({ at: group.from + j })}>
                      <Image src={photo.image} alt={t[photo.key].alt} sizes="(max-width: 671px) 70vw, 560px" />
                    </figure>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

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
