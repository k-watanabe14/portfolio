"use client";

import { useEffect } from "react";
import { measure } from "./measure";

export function Track() {
  useEffect(() => {
    function click(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-track]") : null;
      const name = target?.dataset.track;
      if (name) measure(name, target.dataset.trackPlace ? { place: target.dataset.trackPlace } : undefined);
    }
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return null;
}
