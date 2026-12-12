"use client";

import { useEffect } from "react";
import { breakpoints, content } from "@/lib/breakpoints";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// 動きの並べ方（高さ・重ね方）は、CSS が「動きを減らす」設定と JS の有無で決める。ここはスクロールに合わせて値を書くだけ
export function TopMotion() {
  useEffect(() => {
    const top = document.querySelector<HTMLElement>("[data-top]");
    if (!top) return;
    const all = (selector: string) => [...top.querySelectorAll<HTMLElement>(selector)];
    const one = (selector: string) => top.querySelector<HTMLElement>(selector);
    const cleanup: (() => void)[] = [];
    const listen = (target: EventTarget, type: string, fn: EventListener, options?: AddEventListenerOptions) => {
      target.addEventListener(type, fn, options);
      cleanup.push(() => target.removeEventListener(type, fn));
    };

    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.toggleAttribute("data-in", true);
          reveal.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    all("[data-reveal]").forEach((el) => reveal.observe(el));
    cleanup.push(() => reveal.disconnect());

    const intro = one("[data-intro]");
    const stage = one("[data-stage]");
    const message = one("[data-message]");
    const lead = one("[data-lead]");
    const flow = one("[data-flow]");
    const fades = all("[data-fade]");
    const rests = all("[data-rest]");
    const nodes = all("[data-node]");
    const sources = all("[data-step]");
    const cards = all("[data-card]");
    const pin = one("[data-pin]");
    const band = one("[data-band]");

    // 「動きを減らす」に切り替えたら、書いた値を消して、CSS の並べ方に戻す
    const written = [message, lead, flow, band, pin, ...fades, ...rests, ...nodes, ...cards].filter(
      (el): el is HTMLElement => el !== null,
    );
    const props = ["transform", "opacity", "visibility", "filter", "--line", "--inset", "--p", "--glow"];
    function clear() {
      for (const el of written) for (const prop of props) el.style.removeProperty(prop);
      nodes.forEach((node) => node.parentElement?.style.removeProperty("--dot"));
    }

    // 測る値は、大きさが変わったときと、字の形が届いたときだけ取り直す
    let flight: { dx: number; dy: number; scale: number }[] = [];
    let pinStuck = 0;
    let pinPad = 0;
    let pinSmall = 1;
    let stack = 0;
    let lastStuck = 0;
    function measure() {
      if (pin?.parentElement) {
        pinStuck = parseFloat(getComputedStyle(pin).top) || 0;
        pinPad = parseFloat(getComputedStyle(pin.parentElement).paddingTop) || 0;
        pinSmall =
          (parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.25) /
          parseFloat(getComputedStyle(pin).fontSize);
      }
      if (cards[0]) stack = parseFloat(getComputedStyle(cards[0]).getPropertyValue("--stack")) || 0;
      const last = cards[cards.length - 1];
      if (last) lastStuck = parseFloat(getComputedStyle(last).top) || 0;
      if (!lead || !stage || !message) return;
      lead.style.transform = "";
      nodes.forEach((node) => (node.style.transform = ""));
      const sourceSize = parseFloat(getComputedStyle(lead).fontSize);
      flight = nodes.map((node, i) => {
        const from = sources[i].getBoundingClientRect();
        const to = node.getBoundingClientRect();
        return {
          dx: from.left - to.left,
          dy: from.top - to.top,
          scale: sourceSize / parseFloat(getComputedStyle(node).fontSize),
        };
      });
    }

    // 1コマごとに、先にすべて読み、そのあとまとめて書く。読みと書きを交互にすると、読むたびに組み直しが起きる
    function read() {
      return {
        vh: innerHeight,
        narrow: innerWidth < breakpoints.md,
        width: document.documentElement.clientWidth,
        intro: intro?.getBoundingClientRect() ?? null,
        rise: message?.offsetTop ?? 0,
        pinTop: pin?.parentElement?.getBoundingClientRect().top ?? 0,
        cardTops: cards.map((card) => card.getBoundingClientRect().top),
        bandTop: band?.getBoundingClientRect().top ?? 0,
      };
    }

    function write(r: ReturnType<typeof read>) {
      if (r.intro && stage && message && lead && flow) {
        const p = clamp(-r.intro.top / (r.intro.height - r.vh));
        const out = easeInOut(span(p, 0.02, 0.2));
        const rise = r.rise - (r.narrow ? 24 : 88);
        message.style.transform = `translate3d(0, ${-out * rise}px, 0) scale(${1 - out * (r.narrow ? 0.62 : 0.66)})`;
        message.style.opacity = String(1 - span(p, 0.62, 0.72) * 0.85);
        fades.forEach((el) => {
          el.style.opacity = String(1 - span(p, 0, 0.08));
          el.style.visibility = p > 0.1 ? "hidden" : "";
        });
        const shown = span(p, 0.14, 0.26);
        const lift = (1 - easeOut(shown)) * 40;
        lead.style.opacity = String(shown);
        lead.style.transform = `translateY(${lift}px)`;
        rests.forEach((el) => (el.style.opacity = String(1 - span(p, 0.32, 0.42))));
        nodes.forEach((node, i) => {
          const f = flight[i];
          if (!f) return;
          const t = easeInOut(span(p, 0.38 + i * 0.025, 0.56 + i * 0.025));
          node.style.opacity = String(shown);
          node.style.transform = `translate3d(${f.dx * (1 - t)}px, ${(f.dy + lift) * (1 - t)}px, 0) scale(${lerp(f.scale, 1, t)})`;
          node.parentElement?.style.setProperty("--dot", String(easeOut(span(p, 0.6 + i * 0.03, 0.66 + i * 0.03))));
        });
        flow.style.setProperty("--line", String(easeInOut(span(p, 0.56, 0.72))));
      }

      if (pin) {
        const t = easeOut(span(pinStuck - (r.pinTop + pinPad), 0, 100));
        // 見出しは背が低いので、カードより長く止まっていられる。最後のカードが流れ出したら、同じだけ上へ流す
        const last = r.cardTops[r.cardTops.length - 1];
        const out = last === undefined ? 0 : Math.min(0, last - lastStuck);
        pin.style.transform = `translateY(${out}px) scale(${lerp(1, pinSmall, t)})`;
      }

      cards.forEach((card, i) => {
        const below = r.cardTops[i + 1];
        const k = below === undefined ? 0 : clamp((r.vh - below) / Math.max(1, r.vh - r.cardTops[i] - stack));
        card.style.transform = `scale(${1 - k * 0.06})`;
        card.style.filter = k > 0 ? `brightness(${1 - k * 0.25})` : "";
      });

      if (band) {
        const p = easeOut(clamp((r.vh - r.bandTop) / (r.vh * 0.6)));
        band.style.setProperty("--inset", `${r.narrow ? 16 : Math.max(24, (r.width - content) / 2 + 24)}px`);
        band.style.setProperty("--p", p.toFixed(4));
      }
    }

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw() {
      frame = 0;
      if (!still.matches) write(read());
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function remeasure() {
      if (still.matches) return;
      measure();
      request();
    }

    listen(window, "scroll", request, { passive: true });
    listen(window, "resize", remeasure);
    listen(still, "change", () => (still.matches ? clear() : remeasure()));
    if (stage) {
      const resized = new ResizeObserver(remeasure);
      resized.observe(stage);
      cleanup.push(() => resized.disconnect());
    }
    let alive = true;
    document.fonts?.ready.then(() => {
      if (alive) remeasure();
    });
    cleanup.push(() => (alive = false));
    if (band) {
      listen(band, "pointermove", (event) => {
        if (still.matches) return;
        const r = band.getBoundingClientRect();
        band.style.setProperty("--glow", `${(((event as PointerEvent).clientX - r.left) / r.width) * 100}%`);
      });
    }
    remeasure();

    return () => {
      cancelAnimationFrame(frame);
      cleanup.forEach((fn) => fn());
    };
  }, []);

  return null;
}
