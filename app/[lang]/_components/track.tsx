"use client";

import { track } from "@vercel/analytics";
import { useEffect } from "react";

export function Track() {
  useEffect(() => {
    function click(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-track]") : null;
      const name = target?.dataset.track;
      if (name) track(name, target.dataset.trackPlace ? { place: target.dataset.trackPlace } : undefined);
    }
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return null;
}
