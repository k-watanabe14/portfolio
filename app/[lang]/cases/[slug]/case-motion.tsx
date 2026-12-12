"use client";

import { useEffect } from "react";

export function CaseMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-case]");
    if (!root) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanup: (() => void)[] = [];
    if (!reduce) root.dataset.motion = "";

    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.toggleAttribute("data-in", true);
          reveal.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    root.querySelectorAll("[data-reveal], [data-rise]").forEach((el) => reveal.observe(el));
    cleanup.push(() => reveal.disconnect());

    const tracks = [...root.querySelectorAll<HTMLElement>("[data-tl]")];
    const flips = [...root.querySelectorAll<HTMLElement>("[data-flip]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = innerHeight * 0.62;
      for (const track of tracks) {
        const box = track.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (line - box.top) / box.height));
        track.style.setProperty("--p", reduce ? "1" : p.toFixed(4));
        track.querySelectorAll<HTMLElement>("[data-tl-step]").forEach((step) => {
          const dot = step.firstElementChild?.getBoundingClientRect();
          step.toggleAttribute("data-on", reduce || (dot ? dot.top + dot.height / 2 < line : false));
        });
      }
      for (const card of flips) {
        const box = card.getBoundingClientRect();
        card.toggleAttribute("data-flipped", !reduce && box.top + box.height / 2 < innerHeight * 0.55);
      }
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    if (tracks.length || flips.length) {
      update();
      addEventListener("scroll", request, { passive: true });
      addEventListener("resize", request);
      cleanup.push(() => {
        removeEventListener("scroll", request);
        removeEventListener("resize", request);
        cancelAnimationFrame(frame);
      });
    }

    return () => cleanup.forEach((fn) => fn());
  }, []);
  return null;
}
