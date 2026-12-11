import Image, { type StaticImageData } from "next/image";
import occupancy from "@/public/images/cases/occupancy.jpg";
import demandForecasting from "@/public/images/cases/demand-forecasting.jpg";
import seating from "@/public/images/cases/seating.jpg";
import dataPlatform from "@/public/images/cases/data-platform.jpg";
import orderRecommendation from "@/public/images/cases/order-recommendation.jpg";
import documentAnalysis from "@/public/images/cases/document-analysis.jpg";
import shiftOptimization from "@/public/images/cases/shift-optimization.jpg";
import documentReading from "@/public/images/cases/document-reading.jpg";
import hontabi from "@/public/images/cases/hontabi.jpg";
import { ChatScreen } from "./chat-screen";

const photos: Record<string, StaticImageData> = {
  "demand-forecasting": demandForecasting,
  "order-recommendation": orderRecommendation,
  "document-analysis": documentAnalysis,
  occupancy,
  seating,
  "shift-optimization": shiftOptimization,
  "document-reading": documentReading,
  "data-platform": dataPlatform,
  hontabi,
};

export function hasCasePhoto(slug: string) {
  return slug in photos || slug === "generative-ai";
}

export function photoFor(slug: string): StaticImageData | undefined {
  return photos[slug];
}

export function CasePhoto({ slug, sizes, priority }: { slug: string; sizes: string; priority?: boolean }) {
  const photo = photos[slug];
  if (photo) return <Image src={photo} alt="" sizes={sizes} priority={priority} />;
  if (slug === "generative-ai") return <ChatScreen />;
  return null;
}
