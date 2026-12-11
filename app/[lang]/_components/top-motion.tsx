"use client";

import { useEffect } from "react";
import { breakpoints, content } from "@/lib/breakpoints";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function TopMotion() {
  useEffect(() => {
    const top = document.querySelector<HTMLElement>("[data-top]");
    if (!top) return;
    const all = <T extends Element = HTMLElement>(selector: string) => [...top.querySelectorAll<T & Element>(selector)] as T[];
    const one = <T extends Element = HTMLElement>(selector: string) => top.querySelector(selector) as T | null;
    const cleanup: (() => void)[] = [];
    const listen = (target: EventTarget, type: string, fn: EventListener, options?: AddEventListenerOptions) => {
      target.addEventListener(type, fn, options);
      cleanup.push(() => target.removeEventListener(type, fn));
    };

    const items = all("[data-area]");
    const photos = all("[data-area-photo]");
    let area = 0;
    let hovered = -1;
    const show = (n: number) => {
      if (n === area) return;
      photos.forEach((photo, i) => {
        photo.toggleAttribute("data-was", i === area);
        photo.toggleAttribute("data-on", i === n);
      });
      items.forEach((item, i) => item.toggleAttribute("data-on", i === n));
      area = n;
    };
    items.forEach((item, i) => {
      listen(item, "pointerenter", () => {
        hovered = i;
        show(i);
      });
      listen(item, "pointerleave", () => {
        hovered = -1;
        request();
      });
      listen(item, "focusin", () => show(i));
    });

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) top.dataset.motion = "";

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
    const zones = all("[data-zone]");
    const cards = all("[data-card]");
    const band = one("[data-band]");
    let flight: { dx: number; dy: number; scale: number }[] = [];

    function measure() {
      if (!lead || !stage || !message) return;
      lead.style.transform = "";
      nodes.forEach((node) => (node.style.transform = ""));
      const sourceSize = parseFloat(getComputedStyle(lead).fontSize);
      flight = nodes.map((node, i) => {
        const from = sources[i].getBoundingClientRect();
        const to = node.getBoundingClientRect();
        return { dx: from.left - to.left, dy: from.top - to.top, scale: sourceSize / parseFloat(getComputedStyle(node).fontSize) };
      });
    }

    function frameIntro() {
      if (!intro || !stage || !message || !lead || !flow) return;
      const box = intro.getBoundingClientRect();
      const p = clamp(-box.top / (box.height - innerHeight));
      if (p < 0.38) measure();
      const narrow = innerWidth < breakpoints.md;
      const out = easeInOut(span(p, 0.02, 0.2));
      const rise = message.offsetTop - (narrow ? 24 : 88);
      message.style.transform = `translate3d(0, ${-out * rise}px, 0) scale(${1 - out * (narrow ? 0.62 : 0.66)})`;
      message.style.opacity = String(1 - span(p, 0.62, 0.72) * 0.85);
      fades.forEach((el) => {
        el.style.opacity = String(1 - span(p, 0, 0.08));
        el.style.visibility = p > 0.1 ? "hidden" : "";
      });
      const shown = span(p, 0.14, 0.26);
      lead.style.opacity = String(shown);
      lead.style.transform = `translateY(${(1 - easeOut(shown)) * 40}px)`;
      rests.forEach((el) => (el.style.opacity = String(1 - span(p, 0.32, 0.42))));
      nodes.forEach((node, i) => {
        const f = flight[i];
        if (!f) return;
        const t = easeInOut(span(p, 0.38 + i * 0.025, 0.56 + i * 0.025));
        const lift = (1 - easeOut(shown)) * 40;
        node.style.opacity = String(shown);
        node.style.transform = `translate3d(${f.dx * (1 - t)}px, ${(f.dy + lift) * (1 - t)}px, 0) scale(${lerp(f.scale, 1, t)})`;
        node.parentElement?.style.setProperty("--dot", String(easeOut(span(p, 0.6 + i * 0.03, 0.66 + i * 0.03))));
      });
      flow.style.setProperty("--line", String(easeInOut(span(p, 0.56, 0.72))));
      zones[0]?.style.setProperty("--show", String(easeOut(span(p, 0.74, 0.84))));
      zones[1]?.style.setProperty("--show", String(easeOut(span(p, 0.8, 0.9))));
    }

    function frameCards() {
      const vh = innerHeight;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        let k = 0;
        if (next) {
          const below = next.getBoundingClientRect().top;
          const at = card.getBoundingClientRect().top;
          k = clamp((vh - below) / Math.max(1, vh - at - 28));
        }
        card.style.transform = `scale(${1 - k * 0.06})`;
        card.style.filter = k > 0 ? `brightness(${1 - k * 0.25})` : "";
      });
      all("[data-drift]").forEach((img) => {
        const r = img.parentElement!.getBoundingClientRect();
        img.style.setProperty("--drift", `${((r.top + r.height / 2 - vh / 2) / vh) * -24}px`);
      });
      all("[data-float]").forEach((phone) => {
        const r = phone.getBoundingClientRect();
        const amount = Number(phone.dataset.float);
        phone.style.setProperty("--float", `${((r.top + r.height / 2 - vh / 2) / vh) * -amount}px`);
      });
    }

    const track = one("[data-area-track]");
    const grid = one("[data-area-grid]");
    function frameAreas() {
      if (hovered >= 0 || !items.length) return;
      if (!reduce && track && grid) {
        const r = track.getBoundingClientRect();
        const pinned = parseFloat(getComputedStyle(grid).top) || 0;
        const p = clamp((pinned - r.top) / Math.max(1, r.height - grid.offsetHeight));
        show(Math.min(items.length - 1, Math.floor(p * items.length)));
        return;
      }
      const middle = innerHeight * (innerWidth < breakpoints.md ? 0.62 : 0.5);
      let best = 0;
      let distance = Infinity;
      items.forEach((item, i) => {
        const r = item.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - middle);
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      show(best);
    }

    function frameBand() {
      if (!band) return;
      const r = band.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const p = easeOut(clamp((innerHeight - r.top) / (innerHeight * 0.6)));
      band.style.setProperty("--inset", `${innerWidth < breakpoints.md ? 16 : Math.max(24, (width - content) / 2 + 24)}px`);
      band.style.setProperty("--p", p.toFixed(4));
    }

    let frame = 0;
    function draw() {
      frame = 0;
      frameAreas();
      if (reduce) return;
      frameIntro();
      frameCards();
      frameBand();
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    listen(window, "scroll", request, { passive: true });
    listen(window, "resize", () => {
      measure();
      request();
    });
    if (!reduce) {
      measure();
      document.fonts?.ready.then(() => {
        measure();
        request();
      });
      listen(band ?? window, "pointermove", (event) => {
        if (!band) return;
        const r = band.getBoundingClientRect();
        band.style.setProperty("--glow", `${(((event as PointerEvent).clientX - r.left) / r.width) * 100}%`);
      });
    }
    request();

    return () => {
      cancelAnimationFrame(frame);
      cleanup.forEach((fn) => fn());
      delete top.dataset.motion;
    };
  }, []);

  return null;
}
