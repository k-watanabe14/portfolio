import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { Icon } from "../_components/icons";
import { ComingSoon, Page, PageTitle, Text, hasBody } from "../_components/site";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/work-with-me">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].workWithMe} | ${words[lang].name}`, alternates: alternates(lang, "/work-with-me") };
}

// 並びは docs/decisions/0035。値は 0018・0030・0036
export default async function WorkWithMe({ params }: PageProps<"/[lang]/work-with-me">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/work-with-me" />;

  return (
    <Page lang={lang} path="/work-with-me">
      <main className="wrap page">
        <PageTitle en="Work with me">{words[lang].workWithMe}</PageTitle>
        <p className="lead">ご相談は、メールでどうぞ。</p>
        <p>
          <a className="mail" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </p>

        <section className="case-section">
          <h2>
            <Icon name="yen" size={22} />
            料金と稼働
          </h2>
          <p>料金は、1時間あたり12,500円から（税別）。最後は、中身と稼働で見積もります。</p>
          <p>
            <Text>稼働は、たとえば［本人に聞く：稼働の例］。月120時間までで、短い稼働でも受けます。日ごとの時間でも、週の日数でも、ご調整します。</Text>
          </p>
        </section>

        <section className="case-section">
          <h2>
            <Icon name="laptop" size={22} />
            契約と場所
          </h2>
          <p>業務委託（準委任）で受けます。リモートが基本で、対面もできます。</p>
        </section>

        <section className="case-section">
          <h2>
            <Icon name="talk" size={22} />
            初回の相談
          </h2>
          <p>
            <Text>無料です。［本人に聞く：長さと、何を話すか］</Text>
          </p>
        </section>

        <section className="case-section">
          <h2>
            <Icon name="steps" size={22} />
            連絡したあとの流れ
          </h2>
          <ol className="flow">
            {(
              [
                ["mail", "お返事", "メールに、1営業日以内にお返事します。"],
                ["talk", "打ち合わせ", "やりたいことと状況をうかがいます。"],
                ["document", "提案と見積もり", "進め方と見積もりをお送りします。"],
                ["sign", "契約", "合意できたら、契約を結んで始めます。"],
              ] as const
            ).map(([icon, title, body]) => (
              <li key={title}>
                <Icon name={icon} size={44} />
                <b>{title}</b>
                <span>{body}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="case-section">
          <h2>
            <Icon name="document" size={22} />
            送るときに書いてほしいこと
          </h2>
          <p>会社名、やりたいこと、始めたい時期。整理できていなくてかまいません。</p>
          <p className="note">いただいた内容は、お返事と、問い合わせの記録にだけ使います。</p>
        </section>
      </main>
    </Page>
  );
}
