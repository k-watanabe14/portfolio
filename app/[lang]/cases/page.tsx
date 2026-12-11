import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image, { type StaticImageData } from "next/image";
import { caseStudies } from "@/lib/content";
import { alternates, isLanguage } from "@/lib/languages";
import { words } from "@/lib/words";
import { ComingSoon, Page, PageTitle, hasBody } from "../_components/site";
import { CaseFigure } from "../_components/case-figures";
import { ChatScreen } from "../_components/chat-screen";
import { CaseIndex } from "./case-index";
import occupancy from "@/public/images/cases/occupancy.jpg";
import demandForecasting from "@/public/images/cases/demand-forecasting.jpg";
import seating from "@/public/images/cases/seating.jpg";
import dataPlatform from "@/public/images/cases/data-platform.jpg";
import orderRecommendation from "@/public/images/cases/order-recommendation.jpg";
import documentAnalysis from "@/public/images/cases/document-analysis.jpg";
import shiftOptimization from "@/public/images/cases/shift-optimization.jpg";
import documentReading from "@/public/images/cases/document-reading.jpg";
import bookclub from "@/public/images/bookclub.jpg";

const photos: Record<string, StaticImageData> = {
  "demand-forecasting": demandForecasting,
  "order-recommendation": orderRecommendation,
  "document-analysis": documentAnalysis,
  occupancy,
  seating,
  "shift-optimization": shiftOptimization,
  "document-reading": documentReading,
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
    ) : c.slug === "generative-ai" ? (
      <ChatScreen />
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
