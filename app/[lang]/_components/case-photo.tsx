import Image, { type StaticImageData } from "next/image";
import type { Slug } from "@/lib/content";
import occupancy from "@/public/images/cases/occupancy.jpg";
import demandForecasting from "@/public/images/cases/demand-forecasting.jpg";
import seating from "@/public/images/cases/seating.jpg";
import dataPlatform from "@/public/images/cases/data-platform.jpg";
import orderRecommendation from "@/public/images/cases/order-recommendation.jpg";
import documentAnalysis from "@/public/images/cases/document-analysis.jpg";
import shiftOptimization from "@/public/images/cases/shift-optimization.jpg";
import documentReading from "@/public/images/cases/document-reading.jpg";
import generativeAi from "@/public/images/cases/generative-ai.jpg";
import hontabi from "@/public/images/cases/hontabi.jpg";

const photos: Record<Slug, StaticImageData> = {
  "demand-forecasting": demandForecasting,
  "order-recommendation": orderRecommendation,
  "document-analysis": documentAnalysis,
  occupancy,
  seating,
  "shift-optimization": shiftOptimization,
  "document-reading": documentReading,
  "generative-ai": generativeAi,
  "data-platform": dataPlatform,
  hontabi,
};

export function photoFor(slug: Slug): StaticImageData {
  return photos[slug];
}

export function CasePhoto({ slug, sizes }: { slug: Slug; sizes: string }) {
  return <Image src={photos[slug]} alt="" sizes={sizes} />;
}
