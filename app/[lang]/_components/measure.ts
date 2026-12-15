import { sendGAEvent } from "@next/third-parties/google";
import { track } from "@vercel/analytics";

export const gaId = process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ? process.env.NEXT_PUBLIC_GA_ID : undefined;

export function measure(name: string, properties?: Record<string, string>) {
  track(name, properties);
  if (gaId) sendGAEvent("event", name.replaceAll("-", "_"), properties ?? {});
}
