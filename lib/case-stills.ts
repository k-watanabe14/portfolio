import type { StaticImageData } from "next/image";
import type { Slug } from "@/lib/content";
import type { Language } from "@/lib/languages";
import demandForecastingJa from "@/public/images/cases/demo/demand-forecasting-ja.jpg";
import demandForecastingEn from "@/public/images/cases/demo/demand-forecasting-en.jpg";
import orderRecommendationJa from "@/public/images/cases/demo/order-recommendation-ja.jpg";
import orderRecommendationEn from "@/public/images/cases/demo/order-recommendation-en.jpg";
import documentAnalysisJa from "@/public/images/cases/demo/document-analysis-ja.jpg";
import documentAnalysisEn from "@/public/images/cases/demo/document-analysis-en.jpg";
import occupancyJa from "@/public/images/cases/demo/occupancy-ja.jpg";
import occupancyEn from "@/public/images/cases/demo/occupancy-en.jpg";
import seatingJa from "@/public/images/cases/demo/seating-ja.jpg";
import seatingEn from "@/public/images/cases/demo/seating-en.jpg";
import shiftOptimizationJa from "@/public/images/cases/demo/shift-optimization-ja.jpg";
import shiftOptimizationEn from "@/public/images/cases/demo/shift-optimization-en.jpg";
import documentReadingJa from "@/public/images/cases/demo/document-reading-ja.jpg";
import documentReadingEn from "@/public/images/cases/demo/document-reading-en.jpg";
import generativeAiJa from "@/public/images/cases/demo/generative-ai-ja.jpg";
import generativeAiEn from "@/public/images/cases/demo/generative-ai-en.jpg";
import dataPlatformJa from "@/public/images/cases/demo/data-platform-ja.jpg";
import dataPlatformEn from "@/public/images/cases/demo/data-platform-en.jpg";
import hontabiJa from "@/public/images/cases/demo/hontabi-ja.jpg";
import hontabiEn from "@/public/images/cases/demo/hontabi-en.jpg";

// 事例のデモを撮った静止画。静的に読み込み、大きさと、中身が変わったら変わる URL をビルドが付ける
const stills: Record<Slug, Record<Language, StaticImageData>> = {
  "demand-forecasting": { ja: demandForecastingJa, en: demandForecastingEn },
  "order-recommendation": { ja: orderRecommendationJa, en: orderRecommendationEn },
  "document-analysis": { ja: documentAnalysisJa, en: documentAnalysisEn },
  occupancy: { ja: occupancyJa, en: occupancyEn },
  seating: { ja: seatingJa, en: seatingEn },
  "shift-optimization": { ja: shiftOptimizationJa, en: shiftOptimizationEn },
  "document-reading": { ja: documentReadingJa, en: documentReadingEn },
  "generative-ai": { ja: generativeAiJa, en: generativeAiEn },
  "data-platform": { ja: dataPlatformJa, en: dataPlatformEn },
  hontabi: { ja: hontabiJa, en: hontabiEn },
};

export function caseStill(slug: Slug, lang: Language): StaticImageData {
  return stills[slug][lang];
}
