import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, Text, hasBody, href } from "./_components/site";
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

// 並びは docs/decisions/0035、最初の画面は docs/decisions/0037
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
            <p className="lead">
              AI の取り組みを、要件やスコープが決まる前から受け持ちます。論点の整理、PoC、提案、推進まで。必要なら、自分で作って確かめます。
            </p>
            <p className="facts">
              アクセンチュアでマネージャーを務め、2023年に独立。コーピー、SIGNATE、JPデジタルから依頼を受け、うち2社とは2年以上続いています。
            </p>
            <div className="actions">
              <Link className="button" href={href(lang, "/work-with-me")}>
                {w.contact}
              </Link>
              <Link className="text-link" href={href(lang, "/cases")}>
                {w.seeCases}
              </Link>
            </div>
          </div>
          <div className="hero-photo">
            <Image src={portrait} alt="渡部和馬の写真" priority sizes="(max-width: 860px) 200px, 560px" />
          </div>
        </section>

        <section className="wrap section">
          <h2>頼めること</h2>
          <div className="offer">
            <div>
              <h3>コンサルティング</h3>
              <p>
                要件やスコープが決まっていない段階から、論点の整理、PoC、提案、推進まで受け持ちます。プロジェクトの管理も含みます。
              </p>
            </div>
            <div>
              <h3>開発</h3>
              <p>AI と Web アプリの検証と実装。PoC では、技術の選定から実装と検証まで自分で行います。</p>
            </div>
          </div>
          <p className="terms">
            料金は1時間あたり12,500円から（税別）。稼働は月120時間までで、短い稼働でも受けます。
          </p>
        </section>

        <section className="wrap section">
          <h2>事例</h2>
          <ol className="case-list">
            {caseStudies.map((c) => (
              <li key={c.slug}>
                <p className="case-meta">
                  {c.kind}　{c.period}
                </p>
                <Link className="case-title" href={href(lang, `/cases/${c.slug}`)}>
                  {c.title}
                </Link>
                <p>
                  <Text>{c.summary}</Text>
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap section">
          <h2>作り方</h2>
          <p className="prose">
            このサイトも、読書会のアプリも、AI エージェントに任せて作っています。何を作るか、どちらを採るかは私が決め、判断は1件ずつ書き残します。読書会のアプリ「ほんたび」は、約10か月でコミット1,195、判断の記録222件です（2026年10月29日の時点）。
          </p>
          <p>
            <Link className="text-link" href={href(lang, "/how-i-build")}>
              作り方を見る
            </Link>
          </p>
        </section>

        <section className="wrap section">
          <h2>経歴</h2>
          <p className="prose">
            日本郵政で社内システムの構築を率い、日本 IBM に出向して自然言語処理の製品を開発しました。アクセンチュアで需要予測の AI を作り、マネージャーに。2023年に独立しました。
          </p>
          <p className="links">
            <Link className="text-link" href={href(lang, "/about")}>
              経歴を見る
            </Link>
            <a className="text-link" href={site.linkedin}>
              LinkedIn
            </a>
          </p>
        </section>
      </main>
    </Page>
  );
}
