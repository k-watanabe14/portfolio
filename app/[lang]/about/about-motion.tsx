"use client";

import { useEffect } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// 旅の航路。区間ごとの進み具合（f は段の位置、from は旅の最初の段）を、点線の見える長さ、着いた街、
// 飛行機の位置と向き（航路の接線）にする。区間は段の 9 割で着く
function flyRoute(route: HTMLElement, f: number) {
  const from = Number(route.dataset.from);
  const svg = route.querySelector("svg");
  const parts = [...route.querySelectorAll<SVGPathElement>("[data-hop]")];
  const traces = route.querySelectorAll<SVGPathElement>("[data-trace]");
  const plane = route.querySelector<HTMLElement>("[data-plane]");
  if (!svg) return;
  const box = svg.viewBox.baseVal;
  // 1つの区間が地図の端をまたぐときは、線が2本に分かれる。区間の進み具合を、線の長さの割合で配る
  const hops = new Map<number, number[]>();
  parts.forEach((part, i) => {
    const k = Number(part.dataset.hop);
    hops.set(k, [...(hops.get(k) ?? []), i]);
  });
  let flying: { part: SVGPathElement; s: number } | undefined;
  hops.forEach((list, k) => {
    const l = clamp((f - from - k) / 0.9);
    const lengths = list.map((i) => parts[i].getTotalLength());
    let left = l * lengths.reduce((a, b) => a + b, 0);
    list.forEach((i, n) => {
      const s = Math.min(left, lengths[n]);
      left -= s;
      traces[i]?.style.setProperty("stroke-dashoffset", String(1 - s / lengths[n]));
      if (l > 0 && (s < lengths[n] || n === list.length - 1) && (s > 0 || n === 0)) flying = { part: parts[i], s };
    });
    route.querySelector(`[data-stop="${k}"]`)?.toggleAttribute("data-landed", l >= 1);
  });
  if (!plane) return;
  if (!flying) {
    plane.style.opacity = "0";
    return;
  }
  // 地図は縦と横で縮み方が違うことがあるので、向きは画面の上の大きさで測る
  const sx = route.clientWidth / box.width;
  const sy = route.clientHeight / box.height;
  const { part, s } = flying;
  const length = part.getTotalLength();
  const p = part.getPointAtLength(s);
  const a = part.getPointAtLength(Math.max(0, s - 1));
  const b = part.getPointAtLength(Math.min(length, s + 1));
  const angle = (Math.atan2((b.y - a.y) * sy, (b.x - a.x) * sx) * 180) / Math.PI;
  plane.style.left = `${((p.x - box.x) / box.width) * 100}%`;
  plane.style.top = `${((p.y - box.y) / box.height) * 100}%`;
  plane.style.rotate = `${angle.toFixed(1)}deg`;
  plane.style.opacity = "1";
}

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
        // 段の途中まで含めた位置を --f に入れる。--s で場面を切り替え、--f でスクロールに合わせて動かす。
        // 止まっている間は data-on を付ける。抜けたあとは data-past を付け、流れずに切り替わって消える
        const steps = Number(el.dataset.steps);
        if (steps) {
          const f = clamp(p) * steps;
          el.style.setProperty("--s", String(Math.min(steps - 1, Math.floor(f))));
          el.style.setProperty("--f", f.toFixed(3));
          el.toggleAttribute("data-on", p >= 0 && p < 1);
          el.toggleAttribute("data-past", p >= 1);
          el.querySelectorAll<HTMLElement>("[data-route]").forEach((route) => flyRoute(route, f));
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

    // 止めておく場面（data-stick）の高さを --h に入れる。画面より高いときは、下の端まで見せてから止める
    const sizes = new ResizeObserver((entries) =>
      entries.forEach((entry) => {
        (entry.target as HTMLElement).style.setProperty("--h", `${(entry.target as HTMLElement).offsetHeight}px`);
      }),
    );
    root.querySelectorAll("[data-stick]").forEach((el) => sizes.observe(el));
    cleanup.push(() => sizes.disconnect());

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
