"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Language } from "@/lib/languages";
import styles from "./history.module.css";

const year = 365;

const vertex = `
attribute vec2 aFrom;
attribute vec2 aTo;
attribute vec3 aColor;
attribute float aOrder;
attribute float aSeed;
uniform vec2 uSize;
uniform float uFill;
uniform float uMorph;
uniform float uFade;
uniform float uDot;
uniform float uCell;
uniform float uRatio;
uniform vec3 uAccent;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float shown = clamp((uFill - aOrder) * 30.0, 0.0, 1.0);
  vec2 from = aFrom;
  from.y -= (1.0 - (1.0 - pow(1.0 - shown, 3.0))) * (140.0 + aSeed * 120.0);
  float m = clamp(uMorph * 1.6 - aSeed * 0.6, 0.0, 1.0);
  m = m < 0.5 ? 4.0 * m * m * m : 1.0 - pow(-2.0 * m + 2.0, 3.0) / 2.0;
  vec2 at = mix(from, aTo, m) + vec2((aSeed - 0.5) * 260.0, -180.0 * (0.4 + aSeed)) * sin(3.14159 * m);
  vec2 clip = at / uSize * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = mix(uDot, uCell, m) * uRatio;
  vColor = mix(mix(uAccent, vec3(0.42, 0.66, 1.0), aSeed * 0.55), aColor, m);
  vAlpha = shown * (1.0 - uFade);
}`;

const fragment = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  if (dot(d, d) > 0.25 && vAlpha < 0.999) discard;
  gl_FragColor = vec4(vColor, vAlpha);
}`;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

export function History({
  className,
  days,
  screen,
  lang,
  children,
}: {
  className: string;
  days: number[][];
  screen: string;
  lang: Language;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    const canvas = section?.querySelector("canvas");
    if (!section || !canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const uniform = (name: string) => gl.getUniformLocation(program, name);

    const seeds: { day: number; seed: number }[] = [];
    for (const [day, lines] of days) {
      const n = 1 + Math.floor(Math.log10(lines + 1) * 1.6);
      for (let k = 0; k < n; k++) seeds.push({ day, seed: Math.random() });
    }
    const count = seeds.length;
    const last = days.at(-1)?.[0] ?? year;

    const image = new Image();
    image.src = screen;
    let ready = false;
    let frame = 0;
    let visible = false;

    const buffer = (data: Float32Array, name: string, size: number) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
    };

    function layout() {
      if (!section || !canvas || !gl || !image.naturalWidth) return;
      const narrow = innerWidth <= 760;
      const ratio = Math.min(2, devicePixelRatio);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      gl.viewport(0, 0, canvas.width, canvas.height);

      const ax0 = narrow ? 20 : Math.max(40, (width - 1120) / 2 + 40);
      const ax1 = width - ax0;
      const base = height * (narrow ? 0.74 : 0.8);
      section.style.setProperty("--ax0", `${ax0}px`);
      section.style.setProperty("--ax1", `${ax1}px`);
      section.style.setProperty("--base", `${base}px`);

      const bins = 53;
      const binWidth = (ax1 - ax0) / bins;
      const binOf = (day: number) => Math.min(bins - 1, Math.floor((day / year) * bins));
      const counts = new Array<number>(bins).fill(0);
      for (const s of seeds) counts[binOf(s.day)]++;
      const gap = Math.sqrt((height * (narrow ? 0.4 : 0.5) * binWidth) / Math.max(...counts));
      const perRow = Math.max(1, Math.floor(binWidth / gap));
      const filled = new Array<number>(bins).fill(0);
      const from = new Float32Array(count * 2);
      const order = new Float32Array(count);
      const seed = new Float32Array(count);
      seeds.forEach((s, i) => {
        const b = binOf(s.day);
        const k = filled[b]++;
        from[i * 2] = ax0 + b * binWidth + (binWidth - perRow * gap) / 2 + (k % perRow) * gap + gap / 2;
        from[i * 2 + 1] = base - Math.floor(k / perRow) * gap - gap / 2;
        order[i] = s.day / last;
        seed[i] = s.seed;
      });

      section.style.setProperty("--turn", "0");
      const top = canvas.getBoundingClientRect();
      const img = section.querySelector<HTMLElement>("[data-history-phone] img")?.getBoundingClientRect();
      const frameRect = section.querySelector<HTMLElement>("[data-history-phone] img")?.parentElement?.getBoundingClientRect();
      if (!img || !frameRect) return;
      const columns = narrow ? 46 : 64;
      const rows = Math.round((columns * image.naturalHeight) / image.naturalWidth);
      const cell = img.width / columns;
      const sample = document.createElement("canvas");
      sample.width = columns;
      sample.height = rows;
      const pen = sample.getContext("2d", { willReadFrequently: true })!;
      pen.drawImage(image, 0, 0, columns, rows);
      const pixels = pen.getImageData(0, 0, columns, rows).data;
      const cells: { x: number; y: number; r: number; g: number; b: number; key: number }[] = [];
      for (let y = 0; y < rows; y++) {
        if (img.top - top.top + (y + 1) * cell > frameRect.bottom - top.top) break;
        for (let x = 0; x < columns; x++) {
          const o = (y * columns + x) * 4;
          const [r, g, b] = [pixels[o], pixels[o + 1], pixels[o + 2]];
          const ink = 1 - (r + g + b) / 765;
          const tint = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
          cells.push({ x, y, r, g, b, key: Math.pow(Math.random(), 1 / (0.08 + ink * 2 + tint * 1.5)) });
        }
      }
      cells.sort((a, b) => b.key - a.key);
      const chosen = Array.from({ length: count }, (_, i) => cells[i % cells.length]);
      const byPlace = chosen.map((_, i) => i).sort((a, b) => chosen[a].x - chosen[b].x || chosen[a].y - chosen[b].y);
      const byTime = Array.from({ length: count }, (_, i) => i).sort((a, b) => from[a * 2] - from[b * 2]);
      const to = new Float32Array(count * 2);
      const color = new Float32Array(count * 3);
      byTime.forEach((p, j) => {
        const c = chosen[byPlace[j]];
        to[p * 2] = img.left - top.left + (c.x + 0.5) * cell;
        to[p * 2 + 1] = img.top - top.top + (c.y + 0.5) * cell;
        color[p * 3] = c.r / 255;
        color[p * 3 + 1] = c.g / 255;
        color[p * 3 + 2] = c.b / 255;
      });

      buffer(from, "aFrom", 2);
      buffer(to, "aTo", 2);
      buffer(color, "aColor", 3);
      buffer(order, "aOrder", 1);
      buffer(seed, "aSeed", 1);
      gl.uniform2f(uniform("uSize"), width, height);
      gl.uniform1f(uniform("uRatio"), ratio);
      gl.uniform1f(uniform("uDot"), Math.max(1.6, gap * 0.82));
      gl.uniform1f(uniform("uCell"), cell * 1.08);
      gl.uniform3f(uniform("uAccent"), 31 / 255, 79 / 255, 143 / 255);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      ready = true;
      draw();
    }

    function draw() {
      frame = 0;
      if (!section || !gl || !ready) return;
      const box = section.getBoundingClientRect();
      const p = clamp(-box.top / (box.height - innerHeight));
      const real = span(p, 0.84, 0.9);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniform("uFill"), span(p, 0.04, 0.52) * 1.04);
      gl.uniform1f(uniform("uMorph"), span(p, 0.58, 0.84));
      gl.uniform1f(uniform("uFade"), real * 0.999);
      gl.drawArrays(gl.POINTS, 0, count);
      section.style.setProperty("--axis", String(1 - span(p, 0.56, 0.62)));
      section.style.setProperty("--phone", String(span(p, 0.8, 0.86)));
      section.style.setProperty("--real", String(real));
      section.style.setProperty("--turn", String(1 - span(p, 0.84, 1)));
      section.style.setProperty("--copy", String(1 - span(p, 0.62, 0.72)));
      if (p > 0.9) section.dataset.end = "";
      else delete section.dataset.end;
    }

    const request = () => {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      request();
    });
    seen.observe(section);
    section.dataset.live = "";
    image.onload = layout;
    if (image.complete) layout();
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", layout);
    return () => {
      seen.disconnect();
      removeEventListener("scroll", request);
      removeEventListener("resize", layout);
      cancelAnimationFrame(frame);
      delete section.dataset.live;
    };
  }, [days, screen]);

  const month = new Intl.DateTimeFormat(lang, { month: "short", timeZone: "UTC" });
  return (
    <section ref={ref} className={className}>
      <div className={styles.stage}>
        <canvas className={styles.canvas} aria-hidden="true" />
        <div className={styles.axis} aria-hidden="true">
          {Array.from({ length: 12 }, (_, m) => {
            const mid = Date.UTC(2026, m, 15);
            const day = (mid - Date.UTC(2026, 0, 1)) / 86400000;
            return (
              <span key={m} className={styles.month} style={{ "--at": day / year } as CSSProperties}>
                {month.format(mid)}
              </span>
            );
          })}
        </div>
        {children}
      </div>
    </section>
  );
}
