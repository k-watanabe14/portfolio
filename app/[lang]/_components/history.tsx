"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { breakpoints, content } from "@/lib/breakpoints";
import { colors } from "@/lib/colors";
import type { Language } from "@/lib/languages";
import styles from "./history.module.css";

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
  float shown = clamp((uFill - aOrder) * 24.0, 0.0, 1.0);
  vec2 from = aFrom;
  from.y -= pow(1.0 - shown, 3.0) * (160.0 + aSeed * 160.0);
  float m = clamp(uMorph * 1.6 - aSeed * 0.6, 0.0, 1.0);
  m = m < 0.5 ? 4.0 * m * m * m : 1.0 - pow(-2.0 * m + 2.0, 3.0) / 2.0;
  vec2 at = mix(from, aTo, m) + vec2((aSeed - 0.5) * 260.0, -180.0 * (0.4 + aSeed)) * sin(3.14159 * m);
  vec2 clip = at / uSize * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = mix(uDot, uCell, m) * uRatio;
  vColor = mix(mix(uAccent, vec3(0.24, 0.48, 0.85), aSeed * 0.7), aColor, m);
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
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

export function History({
  className,
  screen,
  count,
  lang,
  children,
}: {
  className: string;
  screen: string;
  count: number;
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

    const seed = Float32Array.from({ length: count }, () => Math.random());
    const counters = [...section.querySelectorAll<HTMLElement>("[data-count]")].map((el) => ({
      el,
      value: Number(el.dataset.count),
      shown: "",
    }));
    const format = new Intl.NumberFormat("en-US");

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
      const narrow = innerWidth < breakpoints.md;
      const ratio = Math.min(2, devicePixelRatio);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      gl.viewport(0, 0, canvas.width, canvas.height);

      const gutter = Math.max(16, innerWidth * 0.04);
      const edge = Math.max(gutter, (width - content) / 2 + gutter);
      const left = narrow ? gutter : width * 0.56;
      const right = width - edge;
      const top = height * (narrow ? 0.27 : 0.2);
      const bottom = height * (narrow ? 0.6 : 0.86);
      const columns = Math.round(Math.sqrt((count * (right - left)) / (bottom - top)));
      const rows = Math.ceil(count / columns);
      const gap = Math.min((right - left) / columns, (bottom - top) / rows);
      const x0 = (left + right) / 2 - (columns * gap) / 2;
      const y0 = bottom - (bottom - top - rows * gap) / 2;
      const from = new Float32Array(count * 2);
      const order = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        from[i * 2] = x0 + (i % columns) * gap + gap / 2;
        from[i * 2 + 1] = y0 - Math.floor(i / columns) * gap - gap / 2;
        order[i] = i / count;
      }

      section.style.setProperty("--turn", "0");
      const box = canvas.getBoundingClientRect();
      const img = section.querySelector<HTMLElement>("[data-history-phone] img");
      const shot = img?.getBoundingClientRect();
      const frameRect = img?.parentElement?.getBoundingClientRect();
      if (!shot || !frameRect) return;
      const across = narrow ? 46 : 64;
      const down = Math.round((across * image.naturalHeight) / image.naturalWidth);
      const cell = shot.width / across;
      const sample = document.createElement("canvas");
      sample.width = across;
      sample.height = down;
      const pen = sample.getContext("2d", { willReadFrequently: true })!;
      pen.drawImage(image, 0, 0, across, down);
      const pixels = pen.getImageData(0, 0, across, down).data;
      const cells: { x: number; y: number; r: number; g: number; b: number; key: number }[] = [];
      for (let y = 0; y < down; y++) {
        if (shot.top - box.top + (y + 1) * cell > frameRect.bottom - box.top) break;
        for (let x = 0; x < across; x++) {
          const o = (y * across + x) * 4;
          const [r, g, b] = [pixels[o], pixels[o + 1], pixels[o + 2]];
          const ink = 1 - (r + g + b) / 765;
          const tint = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
          cells.push({ x, y, r, g, b, key: Math.pow(Math.random(), 1 / (0.08 + ink * 2 + tint * 1.5)) });
        }
      }
      cells.sort((a, b) => b.key - a.key);
      const chosen = Array.from({ length: count }, (_, i) => cells[i % cells.length]);
      const byPlace = chosen.map((_, i) => i).sort((a, b) => chosen[a].x - chosen[b].x || chosen[a].y - chosen[b].y);
      const byLeft = Array.from({ length: count }, (_, i) => i).sort((a, b) => from[a * 2] - from[b * 2]);
      const to = new Float32Array(count * 2);
      const color = new Float32Array(count * 3);
      byLeft.forEach((p, j) => {
        const c = chosen[byPlace[j]];
        to[p * 2] = shot.left - box.left + (c.x + 0.5) * cell;
        to[p * 2 + 1] = shot.top - box.top + (c.y + 0.5) * cell;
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
      gl.uniform1f(uniform("uDot"), Math.max(1.4, gap * 0.72));
      gl.uniform1f(uniform("uCell"), cell * 1.08);
      gl.uniform3f(uniform("uAccent"), ...rgb(colors.accent));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      ready = true;
      draw();
    }

    let started = 0;
    function draw(now = performance.now()) {
      frame = 0;
      if (!section || !gl || !ready) return;
      const box = section.getBoundingClientRect();
      const p = clamp(-box.top / (box.height - innerHeight));
      if (!started && box.top < innerHeight * 0.4) started = now;
      const played = started ? clamp((now - started) / 3200) : 0;
      const fill = Math.max(easeOut(played), span(p, 0.1, 0.2));
      const real = span(p, 0.66, 0.78);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniform("uFill"), fill * 1.05);
      gl.uniform1f(uniform("uMorph"), span(p, 0.2, 0.62));
      gl.uniform1f(uniform("uFade"), real * 0.999);
      gl.drawArrays(gl.POINTS, 0, count);
      for (const counter of counters) {
        const text = format.format(Math.round(counter.value * fill));
        if (text !== counter.shown) counter.el.textContent = counter.shown = text;
      }
      section.style.setProperty("--phone", String(span(p, 0.58, 0.7)));
      section.style.setProperty("--real", String(real));
      section.style.setProperty("--turn", String(1 - span(p, 0.66, 1)));
      if (started && fill < 1) request();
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
      for (const counter of counters) counter.el.textContent = format.format(counter.value);
      delete section.dataset.live;
    };
  }, [count, screen]);

  return (
    <section ref={ref} className={className} lang={lang}>
      <div className={styles.stage}>
        <canvas className={styles.canvas} aria-hidden="true" />
        {children}
      </div>
    </section>
  );
}
