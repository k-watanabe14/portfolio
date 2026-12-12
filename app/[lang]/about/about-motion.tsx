"use client";

import { useEffect } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// 自己紹介のページの動き。スクロールの速さや向きは変えず、スクロールした量を CSS の --p（0〜1）に渡すだけにする。
// 動く並びにするかは、CSS が「動きを減らす」設定と JS の有無で決める（読み込んだあとに組み直さないため）。
// 「動きを減らす」設定の人には何もしない
export function AboutMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-about]");
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cleanup: (() => void)[] = [];
    const listen = (target: EventTarget, type: string, fn: EventListener, options?: AddEventListenerOptions) => {
      target.addEventListener(type, fn, options);
      cleanup.push(() => target.removeEventListener(type, fn));
    };

    // 入ってきたら出す
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.toggleAttribute("data-in", true);
          reveal.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    root.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));
    cleanup.push(() => reveal.disconnect());

    // スクロールした量を --p に入れる
    //  data-p="pin": 中の sticky の場面が止まってから、抜けるまで
    //  data-p="pass": 下の端から入ってから、上の端へ抜けるまで
    const tracked = [...root.querySelectorAll<HTMLElement>("[data-p]")];
    let frame = 0;
    function draw() {
      frame = 0;
      const vh = innerHeight;
      for (const el of tracked) {
        const r = el.getBoundingClientRect();
        let p: number;
        if (el.dataset.p === "pin") {
          const stuck = parseFloat(getComputedStyle(el.firstElementChild ?? el).top) || 0;
          p = (stuck - r.top) / Math.max(1, r.height - (vh - stuck));
        } else {
          p = (vh - r.top) / (vh + r.height);
        }
        el.style.setProperty("--p", clamp(p).toFixed(4));
        // data-steps があれば、止まっている区間をその数に分け、いまの段（0から）を --s に、
        // 段の途中まで含めた位置を --f に入れる。--s で場面を切り替え、--f でスクロールに合わせて動かす
        const steps = Number(el.dataset.steps);
        if (steps) {
          el.style.setProperty("--s", String(Math.min(steps - 1, Math.floor(clamp(p) * steps))));
          el.style.setProperty("--f", (clamp(p) * steps).toFixed(3));
        }
      }
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    listen(window, "scroll", request, { passive: true });
    listen(window, "resize", request);
    request();
    cleanup.push(() => {
      cancelAnimationFrame(frame);
      tracked.forEach((el) => {
        el.style.removeProperty("--p");
        el.style.removeProperty("--s");
        el.style.removeProperty("--f");
      });
    });

    // 丸いボタンが、カーソルに少し寄る
    root.querySelectorAll<HTMLElement>("[data-magnet]").forEach((el) => {
      listen(el, "pointermove", (event) => {
        const e = event as PointerEvent;
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.28}px ${(e.clientY - r.top - r.height / 2) * 0.28}px`;
      });
      listen(el, "pointerleave", () => (el.style.translate = ""));
    });

    return () => {
      cleanup.forEach((fn) => fn());
    };
  }, []);

  return null;
}
