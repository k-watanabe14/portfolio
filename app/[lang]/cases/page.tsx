import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image, { type StaticImageData } from "next/image";
import { caseStudies } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, hasBody } from "../_components/site";
import { CaseFigure } from "../_components/case-figures";
import { CaseScreen, hasCaseScreen } from "../_components/case-screens";
import { CaseIndex } from "./case-index";
import occupancy from "@/public/images/cases/occupancy.jpg";
import demandForecasting from "@/public/images/cases/demand-forecasting.jpg";
import seating from "@/public/images/cases/seating.jpg";
import dataPlatform from "@/public/images/cases/data-platform.jpg";
import bookclub from "@/public/images/bookclub.jpg";

// カードの上の画。仕事の場面がそのまま分かる写真か、その仕事の画面・帳票を描いたもの（docs/decisions/0063・0064）
const photos: Record<string, StaticImageData> = {
  "demand-forecasting": demandForecasting,
  occupancy,
  seating,
  "data-platform": dataPlatform,
  hontabi: bookclub,
};

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return { title: `${words[lang].cases} | ${words[lang].name}`, alternates: alternates(lang, "/cases") };
}

// 全件をカードで並べ、領域で絞り込めるようにする。経験の領域の図はトップだけに置く（docs/decisions/0051・0060）
export default async function Cases({ params }: PageProps<"/[lang]/cases">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  if (!hasBody(lang)) return <ComingSoon lang={lang} path="/cases" />;
  const w = words[lang];
  const items = caseStudies.map((c, i) => ({
    slug: c.slug,
    number: String(i + 1).padStart(2, "0"),
    area: c.area,
    title: c.title,
    summary: c.summary,
    period: c.period,
    role: c.role,
    thumb: photos[c.slug] ? (
      <Image src={photos[c.slug]} alt="" sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 360px" />
    ) : hasCaseScreen(c.slug) ? (
      <CaseScreen slug={c.slug} />
    ) : (
      <div className="case-card-figure">
        <CaseFigure slug={c.slug} />
      </div>
    ),
  }));

  return (
    <Page lang={lang} path="/cases">
      <main className="wrap page">
        <PageTitle en="Case studies">{w.cases}</PageTitle>
        <div className="case-stage">
          <CaseIndex lang={lang} items={items} />
        </div>
      </main>
    </Page>
  );
}
