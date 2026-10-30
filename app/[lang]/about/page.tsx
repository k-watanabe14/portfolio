import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { Icon } from "../_components/icons";
import { ComingSoon, Page, PageTitle, Text, hasBody } from "../_components/site";
import portrait from "@/public/images/portrait.jpg";
import portraitWide from "@/public/images/portrait-wide.jpg";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].about} | ${words[lang].name}`, alternates: alternates(lang, "/about") };
}

// 期間は年まで。出向は出向元の期間の中に書く（docs/rules/content.md 3章）
const career: { years: string; name: string; body: string }[] = [
  {
    years: "2023–",
    name: "個人事業",
    body: "［本人に聞く：CerebroTechnology は屋号か会社か、いつからか］　AI プロジェクトの PM とコンサルタント、開発。コーピー（2023–2025、PM・コンサルタント）、SIGNATE（2024–、PM・コンサルタント）、JPデジタル（2024–2026、開発者）",
  },
  {
    years: "2020–2023",
    name: "アクセンチュア",
    body: "コンサルタントから、2022年にマネージャー。小売業の需要予測の AI の開発と精度の改善、本格導入でのテストチームのリード、チャットボットの開発",
  },
  {
    years: "2018–2020",
    name: "日本 IBM（日本郵政から出向）",
    body: "大量の文書を検索・分析する、機械学習を使った製品の開発と、そのプリセールス",
  },
  {
    years: "2016–2020",
    name: "日本郵政",
    body: "社内のファイル共有などのシステム構築で、プロジェクトリーダー（ベンダーを含め約150人）。出向から戻ったあとは、中期 IT 戦略とリモートワークの環境の展開",
  },
];

// 並びは docs/decisions/0035
export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/about" />;

  return (
    <Page lang={lang} path="/about">
      <main className="wrap page">
        <PageTitle en="About">{words[lang].about}</PageTitle>
        <div className="page-photo">
          <Image src={portraitWide} alt="" sizes="(max-width: 860px) 100vw, 900px" priority />
        </div>
        <div className="intro">
          <Image src={portrait} alt="渡部和馬の写真" sizes="160px" className="intro-photo" />
          <div>
            <p className="lead">
              AI のプロジェクトを、PM とコンサルタントとして受け持っています。日本郵政で社内システムの構築を率いたあと、開発の経験が要ると考え、日本 IBM への出向を自分で申し出ました。アクセンチュアで需要予測の AI を作り、2023年に独立しました。
            </p>
            <p>
              <a className="text-link" href={site.note}>
                独立までのことを書いた記事（note、日本語）
              </a>
            </p>
          </div>
        </div>

        <section className="case-section">
          <h2>職歴</h2>
          <dl className="career">
            {career.map((c) => (
              <div key={c.name}>
                <dt>
                  <span className="years">{c.years}</span>
                  {c.name}
                </dt>
                <dd>
                  <Text>{c.body}</Text>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="case-section">
          <h2>技術</h2>
          <p>Python、TypeScript、JavaScript、SQL、AWS、Azure、Azure OpenAI、Docker、Kubernetes、GitHub、GitLab</p>
        </section>

        <section className="case-section">
          <h2>学歴と試験</h2>
          <p>
            大阪大学 工学部を2014年に卒業し、同大学院 工学研究科（電気電子情報工学）の修士課程を2016年に修了。研究は、モバイルセンサネットワークの分散協調制御で、電子情報通信学会の技術研究報告に第一著者として3件を出しました。
          </p>
          <p>
            プロジェクトマネージャ試験 合格（2019年）、データベーススペシャリスト試験 合格（2018年）、ネットワークスペシャリスト試験 合格（2017年）、情報処理安全確保支援士試験 合格（2017年）。
          </p>
        </section>

        <section className="case-section">
          <h2>人となり</h2>
          <ul className="traits">
            <li>
              <Icon name="home" />
              <span>兵庫で生まれ育ち、いまは東京に住んでいます。</span>
            </li>
            <li>
              <Icon name="book" />
              <span>
                2023年7月から、読書会「本と旅人」の代表として、ほぼ毎週、会を開いています。
                <Text>［本人に聞く：本と旅人の回数・持ち寄られた本の数・延べ人数］</Text>
              </span>
            </li>
            <li>
              <Icon name="run" />
              <span>
                <Text>［本人に聞く：トライアスロンで何をしているか］</Text>
              </span>
            </li>
            <li>
              <Icon name="globe" />
              <span>これまでに約25か国を旅しました。</span>
            </li>
          </ul>
          <p className="links">
            <a className="text-link" href={site.hontotabibito}>
              本と旅人のサイト
            </a>
            <a className="text-link" href={site.linkedin}>
              LinkedIn
            </a>
          </p>
        </section>
      </main>
    </Page>
  );
}
