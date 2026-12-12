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
import travelCopenhagen from "@/public/images/travel-copenhagen.jpg";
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

// 趣味の場面の段。組ごとに3段あり、1段ごとに、スクロールに合わせて人がコースを1区間進むか、飛行機が次の点まで飛ぶ。
// その区間の写真が1枚重なる（トライアスロンは区間に入ったとき、旅は着いたとき）
const hobbyGroups = [
  {
    key: "triathlon",
    from: 0,
    to: 2,
    photos: [
      { key: "triathlonSwim", image: triathlonSwim },
      { key: "triathlon", image: triathlon },
      { key: "triathlonRun", image: triathlonRun },
    ],
  },
  {
    key: "travel",
    from: 3,
    to: 6,
    photos: [
      { key: "travel", image: travel },
      { key: "travelSea", image: travelSea },
      { key: "travelCopenhagen", image: travelCopenhagen },
    ],
  },
] as const;
// 最後の段（6）は、旅の写真が全部重なった画面を見せておくための間
const hobbySteps = 7;
const stepVars = (v: { from?: number; to?: number; at?: number; k?: number; i?: number; n?: number; c?: number }) =>
  Object.fromEntries(Object.entries(v).flatMap(([k, n]) => (typeof n === "number" ? [[`--${k}`, n]] : [])));

// コースを進む3人（右向き）。頭は塗り、手足は線で描く。泳ぐ人は、体が波の高さに来るよう下に寄せて描く。
// 動かない部分（still）と、手足のコマ（poses）に分け、進むあいだはコマを順に替えて、腕で水をかく・ペダルをこぐ・走る。
// 奥の手足（far）は薄く描く。cycles は、1区間のあいだに繰り返す回数。止まっているときは1コマ目を見せる
const legs = [
  {
    key: "swim",
    cycles: 8,
    still: (
      <>
        <circle className={styles.head} cx="35" cy="37" r="3.6" />
        <path d="M6 40 L29 38" />
      </>
    ),
    // 水から出た腕が、前で入水し、後ろで抜け、頭の上を回って、また前へ。足は交互に蹴る
    poses: [
      <path key="0" d="M26 37.5 Q33 18 45 36 M6 40 L2 37" />,
      <path key="1" d="M26 37.5 Q19 27 13 31 M6 40 L2 42.5" />,
      <path key="2" d="M27 37.5 Q26 24 33 21 M6 40 L2 37" />,
      <path key="3" d="M26 37.5 Q35 19 43 27 M6 40 L2 42.5" />,
    ],
  },
  {
    key: "bike",
    cycles: 12,
    still: (
      <>
        <circle cx="11" cy="35" r="7.5" />
        <circle cx="37" cy="35" r="7.5" />
        <circle className={styles.head} cx="31" cy="7" r="3.4" />
        <path d="M11 35 L18 24 L31 24 L37 35 M18 24 L23 35 L11 35 M31 24 L30 20 L33 20 M18 21 L27 12 L31 20" />
      </>
    ),
    // クランクが上、前、下、後ろと回り、足はペダルに乗ったまま膝を曲げ伸ばしする
    poses: [
      <g key="0">
        <path className={styles.far} d="M18 21 L21.1 31.4 L23 39.2" />
        <path d="M23 30.8 L23 39.2 M18 21 L28.2 24.6 L23 30.8" />
      </g>,
      <g key="1">
        <path className={styles.far} d="M18 21 L24.7 29.5 L18.8 35" />
        <path d="M27.2 35 L18.8 35 M18 21 L27 26.9 L27.2 35" />
      </g>,
      <g key="2">
        <path className={styles.far} d="M18 21 L28.2 24.6 L23 30.8" />
        <path d="M23 39.2 L23 30.8 M18 21 L21.1 31.4 L23 39.2" />
      </g>,
      <g key="3">
        <path className={styles.far} d="M18 21 L27 26.9 L27.2 35" />
        <path d="M18.8 35 L27.2 35 M18 21 L24.7 29.5 L18.8 35" />
      </g>,
    ],
  },
  {
    key: "run",
    cycles: 12,
    still: (
      <>
        <circle className={styles.head} cx="30" cy="8" r="3.6" />
        <path d="M27.5 14 L22 26" />
      </>
    ),
    // 手前の脚が前、すれ違い、後ろ、すれ違い。腕は脚と逆に振る
    poses: [
      <g key="0">
        <path className={styles.far} d="M22 26 L18 34 L11 35 M27 16 L33 21 L37 17" />
        <path d="M22 26 L30 31 L28 40 M27 16 L20 19 L17 14" />
      </g>,
      <g key="1">
        <path className={styles.far} d="M22 26 L28.5 29.5 L24 35 M27 16 L31 21.5 L34.5 18.5" />
        <path d="M22 26 L25.5 32.5 L22 40 M27 16 L23.5 22 L27 25" />
      </g>,
      <g key="2">
        <path className={styles.far} d="M22 26 L30 31 L28 40 M27 16 L20 19 L17 14" />
        <path d="M22 26 L18 34 L11 35 M27 16 L33 21 L37 17" />
      </g>,
      <g key="3">
        <path className={styles.far} d="M22 26 L25.5 32.5 L22 40 M27 16 L23.5 22 L27 25" />
        <path d="M22 26 L28.5 29.5 L24 35 M27 16 L31 21.5 L34.5 18.5" />
      </g>,
    ],
  },
];

// 旅の地図。日本で見慣れた、太平洋が真ん中の世界地図（経度 -20〜340 度、緯度 75〜-58 度の正距円筒図法）。
// 座標は [経度, -緯度]。点の地図（world-dots.svg）と航路の viewBox を同じ範囲にそろえ、印と飛行機は % で重ねる。
// 航路は日本、クスコ、サントリーニ、コペンハーゲンの順。どれも北へふくらむ弧にし、クスコから先は地図の右の端を出て左の端から入る
const mapBox = { x: -20, y: -75, w: 360, h: 133 };
const onMap = ([x, y]: readonly [number, number]) => ({
  left: `${((x - mapBox.x) / mapBox.w) * 100}%`,
  top: `${((y - mapBox.y) / mapBox.h) * 100}%`,
});
const japan = [139.7, -35.7] as const;
const stops = [
  [288, 13.5],
  [25.4, -36.4],
  [12.6, -55.7],
] as const;
const flights = [
  ["M139.7 -35.7Q213.8 -70.1 288.0 13.5"],
  ["M288.0 13.5Q314.0 -26.0 340.0 -37.5", "M-20.0 -37.5Q2.7 -47.6 25.4 -36.4"],
  ["M25.4 -36.4Q19.0 -69.6 12.6 -55.7"],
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
    return { key: step, ...t.career[step], years: `${from}–${to ?? w.now}`, current: !to };
  });
  const order = (i: number) => ({ "--i": i });

  return (
    <Page lang={lang} path="/about">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(lang) }} />
      <main className={styles.about} data-about>
        <AboutMotion />

        {/* 左に名前と紹介、右に人前で話している写真。動くときは、スクロールに合わせて写真が画面いっぱいに広がる */}
        <section className={styles.hero} data-p="pin">
          <div className={styles.stage}>
            <div className={styles.copy}>
              <div className={styles.lead}>
                <h1 className={styles.title}>{w.name}</h1>
              </div>
              <div className={styles.story}>
                <p>
                  <Phrases>{t.story}</Phrases>
                </p>
                <More href={site.note} lang={lang}>
                  {t.note}
                </More>
              </div>
            </div>
            <figure className={styles.frame}>
              <Image
                src={portraitWide}
                alt={home.portraitAlt}
                sizes="(max-width: 1055px) 1020px, 100vw"
                loading="eager"
                fetchPriority="high"
              />
            </figure>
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
                    <div className={styles.clients}>
                      <p id="clients" className={styles.clientsLabel}>
                        {w.clients}
                      </p>
                      <ul aria-labelledby="clients">
                        {clientKeys.map((key) => (
                          <li key={key}>
                            {t.clients[key].name}
                            <span
                              className={styles.clientYears}
                            >{`${clients[key].from}–${clients[key].to ?? w.now}`}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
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
                        <svg
                          className={styles.who}
                          viewBox="0 0 48 48"
                          style={stepVars({ n: leg.poses.length, c: leg.cycles })}
                        >
                          {leg.still}
                          {leg.poses.map((pose, i) => (
                            <g key={i} className={styles.pose} style={stepVars({ i })}>
                              {pose}
                            </g>
                          ))}
                        </svg>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.route} aria-hidden="true" data-route data-from={group.from}>
                    <span className={styles.map} />
                    <svg
                      className={styles.routeLines}
                      viewBox={`${mapBox.x} ${mapBox.y} ${mapBox.w} ${mapBox.h}`}
                      preserveAspectRatio="none"
                    >
                      <defs>
                        {flights.flatMap((parts, k) =>
                          parts.map((d, i) => (
                            <mask
                              key={`${k}-${i}`}
                              id={`hobby-flight-${k}-${i}`}
                              maskUnits="userSpaceOnUse"
                              x="-60"
                              y="-120"
                              width="440"
                              height="220"
                            >
                              <path className={styles.trace} d={d} pathLength={1} data-trace />
                            </mask>
                          )),
                        )}
                      </defs>
                      {flights.flatMap((parts, k) =>
                        parts.map((d, i) => (
                          <path
                            key={`${k}-${i}`}
                            className={styles.hop}
                            d={d}
                            mask={`url(#hobby-flight-${k}-${i})`}
                            data-hop={k}
                          />
                        )),
                      )}
                    </svg>
                    <span className={styles.home} style={onMap(japan)} />
                    {stops.map((stop, k) => (
                      <span key={k} className={styles.pin} style={onMap(stop)} data-stop={k} />
                    ))}
                    <span className={styles.plane} style={onMap(stops[2])} data-plane>
                      <svg viewBox="0 0 48 48">
                        <path d={plane} />
                      </svg>
                    </span>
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
