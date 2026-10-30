import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, hasBody, href } from "../_components/site";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/how-i-build">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].howIBuild} | ${words[lang].name}`, alternates: alternates(lang, "/how-i-build") };
}

// 並びは docs/decisions/0035。数字は 2026-10-29 に数えた値（docs/decisions/0011）。公開のあとは自動で出す（docs/decisions/0031）
export default async function HowIBuild({ params }: PageProps<"/[lang]/how-i-build">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/how-i-build" />;

  return (
    <Page lang={lang} path="/how-i-build">
      <main className="wrap page">
        <PageTitle en="How I build">{words[lang].howIBuild}</PageTitle>
        <p className="lead">
          アプリは、AI エージェントに任せて作っています。何を作るか、どちらを採るかは私が決め、判断は1件ずつ書き残します。
        </p>
        <p className="prose">
          読書会のアプリ「ほんたび」は、2026年1月から約10か月で、コミット1,195、判断の記録222件。個人用のアプリ「コンパス」は、2026年9月から約2か月で、コミット948、判断の記録130件です（どちらも2026年10月29日の時点）。
        </p>

        <section className="case-section">
          <h2>Issue から公開まで</h2>
          <ol className="steps">
            <li>何を作るか、なぜ要るかを、私が Issue に書きます。</li>
            <li>エージェントが計画を立て、実装し、型・lint・ビルドの検査を通します。</li>
            <li>決めることが出てきたら、エージェントは手を止め、案と推しを出します。決めるのは私です。</li>
            <li>決めたことは、背景・決定・代償・採らなかった案を、1件ずつ記録に残します。</li>
            <li>画面を撮って確かめ、私が見てから公開します。</li>
          </ol>
        </section>

        <section className="case-section">
          <h2>判断の記録</h2>
          <p>
            このサイトも同じ作り方で作っていて、決まりと判断の記録をすべて公開しています。たとえば、トップの最初の画面を、文字を左に、丸く切り抜いた写真を右に置くと決めた記録があります。
          </p>
          <p>
            <a className="text-link" href={`${site.repository}/tree/main/docs/decisions`}>
              判断の記録を見る
            </a>
          </p>
        </section>

        <section className="case-section">
          <h2>コンパス</h2>
          <p>
            私が毎日使う、個人用のライフ管理のアプリです。ほんたびと同じ作り方で作っています。
          </p>
          <div className="shots">
            <div className="shot">
              画面の写し
              <br />
              あとで、テスト用のデータで撮る
            </div>
          </div>
        </section>

        <section className="case-section">
          <h2>依頼したときに得られるもの</h2>
          <p>
            開発を頼まれたときも、同じ作り方で作ります。判断は理由と一緒に記録に残るので、あとから引き継いだ人も、なぜそうなっているかを追えます。
          </p>
          <p>
            <Link className="text-link" href={href(lang, "/work-with-me")}>
              頼み方を見る
            </Link>
          </p>
        </section>
      </main>
    </Page>
  );
}
