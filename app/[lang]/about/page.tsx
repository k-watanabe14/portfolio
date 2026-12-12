import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { career, careerSteps, clientKeys, clients, content, site } from "@/lib/content";
import { isLanguage, languageInfo, languages, origin, type Language } from "@/lib/languages";
import { pageMetadata } from "@/lib/metadata";
import { words } from "@/lib/words";
import { Phrases } from "../_components/phrases";
import { ExternalArrow, More, Page, href } from "../_components/site";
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

// 旅の島と航路（viewBox 500×600）。島は旅先の数だけ置き、地図の島のように海岸線をでこぼこにし、形をひとつずつ変える。
// 航路は、左下の外から1つ目の島へ、左に回り込んで上の2つ目の島へ、下へ降りてから右上の3つ目の島へ飛ぶ
const islands = [
  {
    x: 150,
    y: 420,
    d: "M36.1 -11.2 32.3 -7.8 29.8 -5.2 30.1 -3.2 27.8 -1.1 27.2 0.9 28.4 3.1 26.7 5.1 26.4 7.4 24.6 9.5 23.5 11.9 21.2 13.9 19.9 16.8 17.6 19.3 14.0 20.6 10.5 21.7 6.7 21.7 3.0 20.2 0.0 20.5 -2.7 19.7 -5.3 19.4 -8.1 19.6 -11.9 21.8 -14.9 21.7 -18.3 21.9 -21.0 21.1 -22.4 19.1 -23.9 17.5 -24.0 15.1 -26.7 14.4 -28.8 13.2 -33.7 12.8 -37.7 11.7 -39.6 9.5 -42.0 7.3 -42.9 4.6 -43.6 1.7 -40.2 -1.3 -37.5 -4.1 -33.2 -6.3 -29.9 -8.4 -25.7 -9.9 -21.6 -11.0 -18.0 -11.8 -14.4 -12.1 -11.6 -12.8 -8.9 -13.0 -7.0 -14.5 -5.0 -16.1 -2.8 -18.5 -0.0 -20.2 2.9 -21.1 6.4 -23.2 9.7 -23.5 12.7 -23.1 15.3 -22.2 18.7 -22.3 21.7 -21.9 27.1 -23.2 31.2 -22.9 34.7 -21.8 36.9 -19.9 39.5 -18.0 39.0 -14.9Z",
  },
  {
    x: 360,
    y: 170,
    d: "M26.1 17.8 26.9 21.0 28.0 24.8 25.8 26.1 24.4 28.2 21.2 28.2 17.7 27.5 14.0 26.2 10.3 23.9 7.6 23.4 4.5 21.0 2.1 20.4 -0.4 19.3 -2.9 18.5 -5.2 17.1 -7.4 15.5 -8.5 12.4 -9.2 9.8 -10.2 8.0 -12.3 7.1 -13.1 5.4 -16.7 4.6 -20.0 3.2 -24.5 1.4 -27.7 -1.0 -31.4 -3.8 -33.2 -6.7 -34.6 -9.7 -35.3 -12.6 -34.1 -14.8 -31.8 -16.4 -29.6 -17.6 -28.4 -19.4 -24.5 -19.1 -21.0 -18.6 -19.3 -19.4 -16.4 -19.0 -14.8 -19.7 -13.4 -20.9 -11.3 -21.1 -9.5 -22.1 -7.5 -23.3 -4.7 -21.6 -2.2 -21.4 0.4 -18.9 2.8 -18.3 5.2 -17.2 8.0 -16.8 11.0 -16.1 14.0 -14.9 17.0 -13.3 19.7 -11.4 22.0 -9.1 22.9 -6.3 22.1 -3.5 22.9 -1.3 21.5 0.8 21.5 2.6 20.7 4.2 21.3 6.0 21.7 7.8 23.4 10.2 24.4 12.5 25.7 15.3Z",
    islet:
      "M39.4 -19.7 39.5 -18.4 38.7 -17.5 37.0 -17.4 35.4 -17.8 33.9 -18.4 32.6 -18.8 31.4 -19.4 29.8 -19.9 28.4 -20.9 27.7 -22.2 27.7 -23.4 28.6 -24.3 29.7 -24.8 30.5 -25.4 31.5 -25.7 32.6 -26.3 34.1 -26.8 35.8 -26.2 37.2 -25.2 38.0 -24.0 38.4 -22.8 38.9 -21.8 39.1 -20.9ZM47.6 -10.0 47.5 -9.1 47.0 -8.2 45.8 -7.7 44.6 -7.5 43.5 -7.8 42.4 -8.0 41.5 -8.5 40.8 -9.2 40.2 -10.0 40.3 -11.0 41.1 -11.7 42.2 -12.2 43.4 -12.5 44.5 -12.2 45.5 -11.9 46.5 -11.5 47.3 -10.9Z",
  },
  {
    x: 440,
    y: 350,
    d: "M35.3 5.3 32.1 6.1 28.3 6.5 26.6 7.2 26.0 8.2 27.4 9.9 30.9 12.9 33.5 16.1 32.8 18.3 32.0 20.9 27.1 21.1 21.8 20.8 15.9 19.5 11.2 19.1 6.0 17.2 1.7 15.6 -2.1 13.6 -4.9 11.3 -7.4 10.0 -9.7 8.9 -11.8 7.8 -16.1 8.0 -19.1 7.2 -22.8 6.5 -27.9 5.9 -29.1 4.4 -32.8 3.1 -33.0 1.6 -35.2 0.1 -37.6 -1.4 -42.0 -3.2 -45.4 -5.2 -48.3 -7.3 -52.1 -9.9 -49.8 -11.4 -48.9 -13.2 -43.8 -13.8 -41.5 -15.0 -36.7 -15.3 -31.5 -15.1 -26.3 -14.7 -20.8 -13.6 -16.3 -12.7 -11.8 -11.2 -9.3 -11.3 -7.1 -12.1 -4.3 -12.3 -1.5 -14.0 2.2 -14.4 5.9 -13.7 9.6 -13.0 13.2 -12.1 16.6 -11.0 21.4 -10.6 24.9 -9.4 29.0 -8.3 33.6 -7.1 38.6 -5.8 41.6 -4.0 41.3 -2.0 41.3 -0.2 40.7 1.5 40.0 3.0 36.5 4.1Z",
    islet:
      "M-44.7 -12.9 -45.6 -12.2 -46.4 -11.6 -47.5 -11.3 -48.3 -10.8 -49.4 -10.4 -50.8 -10.2 -52.3 -10.4 -53.4 -11.3 -54.0 -12.3 -54.1 -13.2 -54.3 -14.1 -54.4 -14.9 -54.5 -15.8 -54.2 -16.8 -53.5 -17.6 -52.0 -17.7 -50.6 -17.6 -49.4 -17.1 -48.4 -16.5 -47.2 -16.3 -46.2 -15.7 -44.8 -15.0 -44.2 -13.9Z",
  },
];
const hops = [
  "M-40 590C120 600 240 540 150 420",
  "M150 420C70 340 80 150 210 120S360 120 360 170",
  "M360 170C330 260 230 400 300 450S400 380 440 350",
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
                  <svg
                    className={styles.route}
                    viewBox="0 0 500 600"
                    aria-hidden="true"
                    data-route
                    data-from={group.from}
                  >
                    <defs>
                      {hops.map((d, k) => (
                        <mask
                          key={k}
                          id={`hobby-hop-${k}`}
                          maskUnits="userSpaceOnUse"
                          x="-200"
                          y="-200"
                          width="900"
                          height="1000"
                        >
                          <path className={styles.trace} d={d} pathLength={1} data-trace />
                        </mask>
                      ))}
                    </defs>
                    {islands.map((island, k) => (
                      <g
                        key={k}
                        className={styles.island}
                        transform={`translate(${island.x} ${island.y})`}
                        data-island={k}
                      >
                        <path className={styles.shallow} d={island.d} transform="scale(1.5)" />
                        <path className={styles.shore} d={island.d} transform="scale(1.22)" />
                        <path className={styles.land} d={island.d} />
                        {island.islet ? <path className={styles.land} d={island.islet} /> : null}
                        <path className={styles.contour} d={island.d} transform="scale(0.55)" />
                      </g>
                    ))}
                    {hops.map((d, k) => (
                      <path key={k} className={styles.hop} d={d} mask={`url(#hobby-hop-${k})`} data-hop />
                    ))}
                    <g className={styles.plane} transform="translate(440 350) rotate(-37)" data-plane>
                      <path d={plane} transform="translate(-18 -18) scale(0.75)" />
                    </g>
                  </svg>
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
