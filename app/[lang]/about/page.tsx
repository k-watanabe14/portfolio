import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import {
  BikeIcon,
  BookIcon,
  HomeIcon,
  StudyIcon,
  TravelIcon,
} from "../_components/icons";
import {
  ComingSoon,
  More,
  Page,
  PageTitle,
  Text,
  hasBody,
} from "../_components/site";
import triathlon from "@/public/images/triathlon.jpg";
import travel from "@/public/images/travel.jpg";
import bookclub from "@/public/images/bookclub.jpg";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return {
    title: `${words[lang].about} | ${words[lang].name}`,
    alternates: alternates(lang, "/about"),
  };
}

// 年表の目盛り。2016年の初めから、2027年の初めまで
const from = 2016;
const to = 2027;
// 続いているものの右の端（2026年12月）
const now = 2026 + 11 / 12;
const span = (start: number, end: number) => ({
  left: `${((start - from) / (to - from)) * 100}%`,
  width: `${((end - start) / (to - from)) * 100}%`,
});

// 期間は年まで。出向は出向元の期間の中に書く（docs/rules/content.md 3章）
// 帯と、その下の3つの段は、同じ年の幅で並ぶ（2016–2020 が4年、2020–2023 が3年、2023– が4年）
const periods: {
  years: string;
  name: string;
  points: string[];
  current?: boolean;
}[] = [
  {
    years: "2016–2020",
    name: "日本郵政",
    points: [
      "社内のファイル共有などのシステム構築で、プロジェクトリーダー（ベンダーを含め約150人）",
      "2018–2020 は日本 IBM に出向。大量の文書を検索・分析する、機械学習を使った製品の開発と、そのプリセールス",
      "出向から戻ったあとは、中期 IT 戦略とリモートワークの環境の展開",
    ],
  },
  {
    years: "2020–2023",
    name: "アクセンチュア",
    points: [
      "コンサルタントから、2022年にマネージャー",
      "小売業の需要予測の AI の開発と精度の改善",
      "本格導入でのテストチームのリード",
      "チャットボットの開発",
    ],
  },
  {
    years: "2023–",
    name: "個人事業",
    current: true,
    points: [
      "AI プロジェクトの PM とコンサルタント、開発",
      "コーピー（2023–2025、PM・コンサルタント）",
      "SIGNATE（2024–、PM・コンサルタント）",
      "JPデジタル（2024–2026、開発者）",
    ],
  },
];

const education: { year: string; body: string }[] = [
  { year: "2014", body: "大阪大学 工学部 卒業" },
  {
    year: "2016",
    body: "大阪大学 大学院 工学研究科（電気電子情報工学）修士課程 修了。研究は、モバイルセンサネットワークの分散協調制御で、電子情報通信学会の技術研究報告に第一著者として3件を出しました",
  },
  {
    year: "2017",
    body: "ネットワークスペシャリスト試験 合格、情報処理安全確保支援士試験 合格",
  },
  { year: "2018", body: "データベーススペシャリスト試験 合格" },
  { year: "2019", body: "プロジェクトマネージャ試験 合格" },
];

const technologies = [
  "Python",
  "TypeScript",
  "JavaScript",
  "SQL",
  "AWS",
  "Azure",
  "Azure OpenAI",
  "Docker",
  "Kubernetes",
  "GitHub",
  "GitLab",
];

// 経歴書のスライドのように、年表と写真で見せる（docs/decisions/0049）。並びは 0035
export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/about" />;
  const w = words[lang];

  return (
    <Page lang={lang} path="/about">
      <main className="wrap page">
        <PageTitle en="About">{w.about}</PageTitle>

        <section className="about-intro">
          <figure className="about-photo">
            <Image
              src={triathlon}
              alt="トライアスロンの大会で自転車をこぐ渡部和馬"
              sizes="(max-width: 860px) 100vw, 480px"
              priority
            />
          </figure>
          <div className="about-text">
            <p className="lead">
              AI のプロジェクトを、PM
              とコンサルタントとして受け持っています。日本郵政で社内システムの構築を率いたあと、開発の経験が要ると考え、日本
              IBM への出向を自分で申し出ました。アクセンチュアで需要予測の AI
              を作り、2023年に独立しました。
            </p>
            <ul className="about-facts">
              <li>
                <HomeIcon size={22} />
                兵庫で生まれ育ち、いまは東京に住んでいます
              </li>
              <li>
                <StudyIcon size={22} />
                大阪大学 大学院で、電気電子情報工学の修士課程を修了しました
              </li>
              <li>
                <BikeIcon size={22} />
                トライアスロンの大会に出ています
              </li>
            </ul>
            <div className="mores">
              <More href={site.note} lang={lang}>
                独立までのことを書いた記事
              </More>
              <More href={site.linkedin} lang={lang}>
                LinkedIn
              </More>
            </div>
          </div>
        </section>

        <section className="about-section" aria-labelledby="timeline">
          <h2 id="timeline" className="section-h2">
            {w.timeline}
          </h2>
          <div className="tl">
            {/* スマホでは、帯の文字が読める幅を保って横に送る */}
            <div className="tl-chart">
              <div className="tl-axis" aria-hidden="true">
                {Array.from({ length: to - from }, (_, i) => from + i).map(
                  (y) => (
                    <span
                      key={y}
                      style={span(y, y + 1)}
                      className={y % 2 === 0 ? "even" : undefined}
                    >
                      {y}
                    </span>
                  ),
                )}
              </div>
              <div className="tl-lane" aria-hidden="true">
                <span className="tl-bar" style={span(2016, 2020)}>
                  日本郵政
                </span>
                <span className="tl-bar" style={span(2020, 2023)}>
                  アクセンチュア
                </span>
                <span className="tl-bar tl-now" style={span(2023, now)}>
                  個人事業
                </span>
              </div>
              <div className="tl-lane tl-sub" aria-hidden="true">
                <span className="tl-bar" style={span(2018, 2020)}>
                  日本 IBM に出向
                </span>
                <span className="tl-bar" style={span(2022, 2023)}>
                  マネージャー
                </span>
                <span className="tl-bar tl-book" style={span(2023.5, now)}>
                  <BookIcon size={14} />
                  読書会「本と旅人」の代表
                </span>
              </div>
            </div>
            <ol className="tl-periods">
              {periods.map((p) => (
                <li key={p.name} className={p.current ? "tl-now" : undefined}>
                  <p className="tl-years">{p.years}</p>
                  <h3>{p.name}</h3>
                  <ul>
                    {p.points.map((point) => (
                      <li key={point}>
                        <Text>{point}</Text>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="about-section" aria-labelledby="technologies">
          <h2 id="technologies" className="section-h2">
            {w.skills}
          </h2>
          <ul className="techs">
            {technologies.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section className="about-section" aria-labelledby="education">
          <h2 id="education" className="section-h2">
            {w.education}
          </h2>
          <dl className="years-list">
            {education.map((e) => (
              <div key={e.body}>
                <dt>{e.year}</dt>
                <dd>{e.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="about-section" aria-labelledby="person">
          <h2 id="person" className="section-h2">
            {w.person}
          </h2>
          <div className="about-person">
            <figure className="photo">
              <Image
                src={bookclub}
                alt="本と旅人の読書会で、卓を囲んで本の話をする参加者"
                sizes="(max-width: 860px) 100vw, 560px"
              />
            </figure>
            <div>
              <p className="about-person-lead">
                <BookIcon size={22} />
                読書会「本と旅人」の代表
              </p>
              <p>
                2023年7月から代表を務めています。週に1〜2回開き、2026年11月までに163回、のべ4,093人が参加しました。2026年10月には、NHK「おはよう日本」で読書会の様子が放送されました。
              </p>
              <More href={site.hontotabibito} lang={lang}>
                本と旅人のサイト
              </More>
            </div>
          </div>
          <div className="about-person about-person-flip">
            <figure className="photo">
              <Image
                src={travel}
                alt="山あいの谷を見下ろす渡部和馬"
                sizes="(max-width: 860px) 100vw, 560px"
              />
            </figure>
            <div>
              <p className="about-person-lead">
                <TravelIcon size={22} />旅
              </p>
              <p>旅が好きで、これまでに約25か国を訪れました。</p>
            </div>
          </div>
        </section>
      </main>
    </Page>
  );
}
