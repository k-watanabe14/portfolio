import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image, { type StaticImageData } from "next/image";
import { caseStudies } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, hasBody } from "../_components/site";
import { CaseFigure } from "../_components/case-figures";
import { CaseIndex } from "./case-index";
import occupancy from "@/public/images/cases/occupancy.jpg";
import demandForecasting from "@/public/images/cases/demand-forecasting.jpg";
import orderRecommendation from "@/public/images/cases/order-recommendation.jpg";
import documentAnalysis from "@/public/images/cases/document-analysis.jpg";
import seating from "@/public/images/cases/seating.jpg";
import shiftOptimization from "@/public/images/cases/shift-optimization.jpg";
import documentReading from "@/public/images/cases/document-reading.jpg";
import generativeAi from "@/public/images/cases/generative-ai.jpg";
import dataPlatform from "@/public/images/cases/data-platform.jpg";
import gathering from "@/public/images/hontabi/gathering.jpg";

// カードの上の画。CC0 の写真と、空室の事例の写真、本と旅人の開催の写真（docs/decisions/0060・0062）。写真の無い事例は概念図を縮めて置く
const photos: Record<string, StaticImageData> = {
  "demand-forecasting": demandForecasting, "order-recommendation": orderRecommendation, "document-analysis": documentAnalysis, "seating": seating, "shift-optimization": shiftOptimization, "document-reading": documentReading, "generative-ai": generativeAi, "data-platform": dataPlatform,
  occupancy,
  hontabi: gathering,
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
