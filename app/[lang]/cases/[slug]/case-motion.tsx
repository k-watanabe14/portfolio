"use client";

import { useEffect } from "react";

// 動きの並べ方は、CSS が「動きを減らす」設定と JS の有無で決める。ここは、画面に入ったかと、スクロールの進みを書くだけ
export function CaseMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-case]");
    if (!root) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const cleanup: (() => void)[] = [];

    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.toggleAttribute("data-in", true);
          reveal.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    root.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));
    cleanup.push(() => reveal.disconnect());

    const tracks = [...root.querySelectorAll<HTMLElement>("[data-tl]")];
    const flips = [...root.querySelectorAll<HTMLElement>("[data-flip]")];
    if (!tracks.length && !flips.length) return () => cleanup.forEach((fn) => fn());

    // 画面に見えているものだけを、スクロールのたびに測る。出入りしたものは、その次のコマで1度だけ測り、出たときの値を残す
    const visible = new Set<Element>();
    const moved = new Set<Element>();
    const seen = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        moved.add(entry.target);
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      request();
    });
    [...tracks, ...flips].forEach((el) => seen.observe(el));
    cleanup.push(() => seen.disconnect());

    let frame = 0;
    const update = () => {
      frame = 0;
      const reduce = still.matches;
      const vh = innerHeight;
      const line = vh * 0.62;
      const measured = (el: Element) => visible.has(el) || moved.has(el);
      const shown = tracks.filter(measured);
      const turned = flips.filter(measured);
      moved.clear();
      // 先にすべて読み、そのあとまとめて書く
      const trackBoxes = shown.map((track) => track.getBoundingClientRect());
      const steps = shown.map((track) =>
        [...track.querySelectorAll<HTMLElement>("[data-tl-step]")].map((step) => ({
          step,
          dot: step.firstElementChild?.getBoundingClientRect(),
        })),
      );
      const flipBoxes = turned.map((card) => card.getBoundingClientRect());
      shown.forEach((track, i) => {
        const box = trackBoxes[i];
        const p = Math.min(1, Math.max(0, (line - box.top) / box.height));
        track.style.setProperty("--p", reduce ? "1" : p.toFixed(4));
        for (const { step, dot } of steps[i]) {
          step.toggleAttribute("data-on", reduce || (dot ? dot.top + dot.height / 2 < line : false));
        }
      });
      turned.forEach((card, i) => {
        const box = flipBoxes[i];
        card.toggleAttribute("data-flipped", !reduce && box.top + box.height / 2 < vh * 0.55);
      });
    };
    function request() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    still.addEventListener("change", request);
    cleanup.push(() => {
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
      still.removeEventListener("change", request);
      cancelAnimationFrame(frame);
    });

    return () => cleanup.forEach((fn) => fn());
  }, []);
  return null;
}
