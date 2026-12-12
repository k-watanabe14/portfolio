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

import demandForecastingCutJa from "@/public/images/cases/cutout/demand-forecasting-ja.webp";
import demandForecastingCutEn from "@/public/images/cases/cutout/demand-forecasting-en.webp";
import orderRecommendationCutJa from "@/public/images/cases/cutout/order-recommendation-ja.webp";
import orderRecommendationCutEn from "@/public/images/cases/cutout/order-recommendation-en.webp";
import documentAnalysisCutJa from "@/public/images/cases/cutout/document-analysis-ja.webp";
import documentAnalysisCutEn from "@/public/images/cases/cutout/document-analysis-en.webp";
import occupancyCutJa from "@/public/images/cases/cutout/occupancy-ja.webp";
import occupancyCutEn from "@/public/images/cases/cutout/occupancy-en.webp";
import seatingCutJa from "@/public/images/cases/cutout/seating-ja.webp";
import seatingCutEn from "@/public/images/cases/cutout/seating-en.webp";
import shiftOptimizationCutJa from "@/public/images/cases/cutout/shift-optimization-ja.webp";
import shiftOptimizationCutEn from "@/public/images/cases/cutout/shift-optimization-en.webp";
import documentReadingCutJa from "@/public/images/cases/cutout/document-reading-ja.webp";
import documentReadingCutEn from "@/public/images/cases/cutout/document-reading-en.webp";
import generativeAiCutJa from "@/public/images/cases/cutout/generative-ai-ja.webp";
import generativeAiCutEn from "@/public/images/cases/cutout/generative-ai-en.webp";
import dataPlatformCutJa from "@/public/images/cases/cutout/data-platform-ja.webp";
import dataPlatformCutEn from "@/public/images/cases/cutout/data-platform-en.webp";
import hontabiCutJa from "@/public/images/cases/cutout/hontabi-ja.webp";
import hontabiCutEn from "@/public/images/cases/cutout/hontabi-en.webp";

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

// 同じデモを、背景を透明にして撮った絵。事例の一覧で、窓や端末の輪郭のまま置く
const cutouts: Record<Slug, Record<Language, StaticImageData>> = {
  "demand-forecasting": { ja: demandForecastingCutJa, en: demandForecastingCutEn },
  "order-recommendation": { ja: orderRecommendationCutJa, en: orderRecommendationCutEn },
  "document-analysis": { ja: documentAnalysisCutJa, en: documentAnalysisCutEn },
  occupancy: { ja: occupancyCutJa, en: occupancyCutEn },
  seating: { ja: seatingCutJa, en: seatingCutEn },
  "shift-optimization": { ja: shiftOptimizationCutJa, en: shiftOptimizationCutEn },
  "document-reading": { ja: documentReadingCutJa, en: documentReadingCutEn },
  "generative-ai": { ja: generativeAiCutJa, en: generativeAiCutEn },
  "data-platform": { ja: dataPlatformCutJa, en: dataPlatformCutEn },
  hontabi: { ja: hontabiCutJa, en: hontabiCutEn },
};

/** 切り抜きの輪郭。窓（四角い画面）か、端末（iPad・スマホ・受付の端末）か */
export type CutoutShape = "window" | "device";

const devices: Slug[] = ["order-recommendation", "seating", "hontabi"];

export function caseCutout(slug: Slug, lang: Language): { image: StaticImageData; shape: CutoutShape } {
  return { image: cutouts[slug][lang], shape: devices.includes(slug) ? "device" : "window" };
}
