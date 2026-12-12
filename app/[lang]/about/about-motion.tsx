"use client";

import { useEffect } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// 自己紹介のページの動き。スクロールの速さや向きは変えず、スクロールした量を CSS の --p（0〜1）に渡すだけにする。
// 「動きを減らす」設定の人には何もしない。そのときは CSS が、動かない並びで見せる
export function AboutMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-about]");
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.dataset.motion = "";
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

    // 数字を 0 から数え上げる。動きが無いときは、最初から本当の数を出している
    const format = new Intl.NumberFormat(document.documentElement.lang || undefined);
    const counts = [...root.querySelectorAll<HTMLElement>("[data-count]")];
    const timers: number[] = [];
    counts.forEach((el) => (el.textContent = format.format(0)));
    const counter = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          counter.unobserve(entry.target);
          const el = entry.target as HTMLElement;
          const to = Number(el.dataset.count);
          const start = performance.now();
          const step = (now: number) => {
            const k = clamp((now - start) / 1600);
            el.textContent = format.format(Math.round(to * (1 - (1 - k) ** 4)));
            if (k < 1) timers.push(requestAnimationFrame(step));
          };
          timers.push(requestAnimationFrame(step));
        }),
      { threshold: 0.6 },
    );
    counts.forEach((el) => counter.observe(el));
    cleanup.push(() => {
      counter.disconnect();
      timers.forEach(cancelAnimationFrame);
      counts.forEach((el) => (el.textContent = format.format(Number(el.dataset.count))));
    });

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
      tracked.forEach((el) => el.style.removeProperty("--p"));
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
      delete root.dataset.motion;
    };
  }, []);

  return null;
}
