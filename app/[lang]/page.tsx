import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { Coverage } from "./_components/coverage";
import { ComingSoon, Heading, More, Page, hasBody, href } from "./_components/site";
import portrait from "@/public/images/portrait.jpg";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return {
    title: words[lang].name,
    description: words[lang].description,
    alternates: alternates(lang, ""),
  };
}

// 並びは docs/decisions/0035・0048、最初の画面は docs/decisions/0037
export default async function Top({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="" />;
  const w = words[lang];

  return (
    <Page lang={lang} path="">
      <main>
        <section className="hero">
          <div className="hero-text">
            <p className="kicker">AI コンサルティング・開発</p>
            <h1 className="name">
              <span>{w.name}</span>
              <span className="name-en" lang="en">
                Kazuma Watanabe
              </span>
            </h1>
            {/* 何をする人かを1行で言い、範囲を1文で足す。経歴の事実は自己紹介のページに置く（docs/decisions/0054） */}
            <p className="hero-message">AI の構想から、動くシステムまで。</p>
            <p className="lead">
              要件やスコープが決まる前の論点の整理から、PoC、提案、推進まで受け持ちます。必要なら、自分で作って確かめます。
            </p>
            <div className="actions">
              <More href={href(lang, "/contact")} primary>
                {w.contact}
              </More>
              <More href={href(lang, "/cases")}>{w.seeCases}</More>
            </div>
          </div>
          <div className="hero-photo">
            <Image src={portrait} alt="渡部和馬の写真" priority sizes="(max-width: 860px) 128px, 280px" />
          </div>
        </section>

        {/* 2つの仕事を、同じ流れの上に帯で重ねて見せる（docs/decisions/0054） */}
        <section className="band">
          <Heading en="Service">頼めること</Heading>
          <div className="service">
            <ol className="service-steps phases">
              {["論点の整理", "PoC", "提案", "推進"].map((step) => (
                <li key={step} className="on">
                  {step}
                </li>
              ))}
            </ol>
            <div className="service-lane service-main">
              <h3 className="service-bar">コンサルティング</h3>
              <p>要件やスコープが決まっていない段階から、最後まで受け持ちます。プロジェクトの管理も含みます。</p>
            </div>
            <div className="service-lane service-sub">
              <h3 className="service-bar">開発</h3>
              <p>AI と Web アプリの検証と実装。PoC では、技術の選定から実装と検証まで自分で行います。</p>
            </div>
          </div>
        </section>

        <section className="panel">
          <Heading en="Areas of experience">{w.areas}</Heading>
          <div className="top-cases">
            <p className="top-cases-lead">需要予測から生成 AI まで。提案から運用まで。</p>
            <Coverage lang={lang} />
          </div>
          <div className="band-more">
            <More href={href(lang, "/cases")}>{w.cases}</More>
          </div>
        </section>

        {/* 丸い写真と3行。LinkedIn はほかのサイトへ飛ぶと分かる矢印にする（docs/decisions/0048） */}
        <section className="profile">
          <Heading en="About">経歴</Heading>
          <div className="profile-body">
            <Image className="profile-photo" src={portrait} alt="" sizes="160px" />
            <div>
              <p className="prose">
                日本郵政で社内システムの構築を率い、日本 IBM に出向して自然言語処理の製品を開発しました。アクセンチュアで需要予測の AI を作り、マネージャーに。2023年に独立しました。
              </p>
              <div className="mores">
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
