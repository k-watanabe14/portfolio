"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { Slug } from "@/lib/content";
import type { Language } from "@/lib/languages";
import type { Prepared } from "./demo/documents-model";

// 事例のページは1件のデモしか使わない。ここで読み分け、ほかの9件の JS を送らない
type Props = { lang: Language };

const demos: Record<Exclude<Slug, "document-analysis">, ComponentType<Props>> = {
  "demand-forecasting": dynamic(() => import("./demo/forecast").then((m) => m.ForecastDemo)),
  "order-recommendation": dynamic(() => import("./demo/order").then((m) => m.OrderDemo)),
  occupancy: dynamic(() => import("./demo/occupancy").then((m) => m.OccupancyDemo)),
  seating: dynamic(() => import("./demo/seating").then((m) => m.SeatingDemo)),
  "shift-optimization": dynamic(() => import("./demo/shift").then((m) => m.ShiftDemo)),
  "document-reading": dynamic(() => import("./demo/reading").then((m) => m.ReadingDemo)),
  "generative-ai": dynamic(() => import("./demo/chat").then((m) => m.ChatDemo)),
  "data-platform": dynamic(() => import("./demo/platform").then((m) => m.PlatformDemo)),
  hontabi: dynamic(() => import("./demo/hontabi").then((m) => m.HontabiDemo)),
};

const DocumentsDemo = dynamic(() => import("./demo/documents").then((m) => m.DocumentsDemo));

export type CaseDemoProps =
  | { slug: Exclude<Slug, "document-analysis">; lang: Language }
  | { slug: "document-analysis"; lang: Language; model: Prepared };

export function CaseDemo(props: CaseDemoProps) {
  if (props.slug === "document-analysis") return <DocumentsDemo lang={props.lang} model={props.model} />;
  const Demo = demos[props.slug];
  return <Demo lang={props.lang} />;
}
