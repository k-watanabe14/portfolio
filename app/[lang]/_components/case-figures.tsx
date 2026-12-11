import type { ReactNode } from "react";
import type { Slug } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { ChatDemo } from "./demo/chat";
import { DocumentsDemo } from "./demo/documents";
import { ForecastDemo } from "./demo/forecast";
import { HontabiDemo } from "./demo/hontabi";
import { OccupancyDemo } from "./demo/occupancy";
import { OrderDemo } from "./demo/order";
import { PlatformDemo } from "./demo/platform";
import { ReadingDemo } from "./demo/reading";
import { SeatingDemo } from "./demo/seating";
import { ShiftDemo } from "./demo/shift";
import styles from "./figures.module.css";

type Props = { lang: Language };

const demos: Record<Slug, (props: Props) => ReactNode> = {
  "demand-forecasting": ForecastDemo,
  "order-recommendation": OrderDemo,
  "document-analysis": DocumentsDemo,
  occupancy: OccupancyDemo,
  seating: SeatingDemo,
  "shift-optimization": ShiftDemo,
  "document-reading": ReadingDemo,
  "generative-ai": ChatDemo,
  "data-platform": PlatformDemo,
  hontabi: HontabiDemo,
};

export function CaseFigure({ slug, lang }: { slug: Slug; lang: Language }) {
  const Demo = demos[slug];
  return (
    <figure className={styles.fig} data-case-demo>
      <Demo lang={lang} />
    </figure>
  );
}
