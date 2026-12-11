import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, hasBody } from "../_components/site";
import { ContactForm } from "./contact-form";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].contact} | ${words[lang].name}`, alternates: alternates(lang, "/contact") };
}

// 上に、送る前に知っておいてほしいこと。下にフォーム（docs/decisions/0046）。値は 0018・0030・0036
const terms: { term: string; body: string }[] = [
  { term: "料金", body: "1時間あたり12,500円から（税別）。最後は、中身と稼働で見積もります。" },
  { term: "稼働", body: "月120時間までで、短い稼働でも受けます。日ごとの時間でも、週の日数でも、ご調整します。" },
  { term: "契約と場所", body: "業務委託（準委任）で受けます。リモートが基本で、対面もできます。" },
  { term: "初回の相談", body: "無料です。" },
  { term: "書いてほしいこと", body: "会社名、やりたいこと、始めたい時期。整理できていなくてかまいません。" },
];

const flow = ["1営業日以内にお返事", "打ち合わせ", "提案と見積もり", "契約して開始"];

export default async function Contact({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/contact" />;
  const w = words[lang];

  return (
    <Page lang={lang} path="/contact">
      <main className="wrap page">
        <PageTitle en="Contact">{w.contact}</PageTitle>

        <section className="contact-terms" aria-labelledby="before-contact">
          <h2 id="before-contact" className="section-h2">
            {w.beforeContact}
          </h2>
          <ol className="phases contact-flow" aria-label="お問い合わせのあとの流れ">
            {flow.map((f) => (
              <li key={f} className="on">
                {f}
              </li>
            ))}
          </ol>
          <dl className="terms-list">
            {terms.map((t) => (
              <div key={t.term}>
                <dt>{t.term}</dt>
                <dd>{t.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="contact-form-section" aria-label={w.contact}>
          <ContactForm lang={lang} />
        </section>
      </main>
    </Page>
  );
}
