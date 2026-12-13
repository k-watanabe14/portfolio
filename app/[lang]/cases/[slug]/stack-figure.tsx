"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CaseStudy, StackNode } from "@/lib/content";
import type { Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { StackIcon } from "../../_components/icons";
import s from "./page.module.css";
import f from "./stack-figure.module.css";

type Stack = NonNullable<CaseStudy["stack"]>;
type Base = NonNullable<Stack["base"]>[number];
type Box = { x: number; y: number; w: number; h: number };
type Wire = { d: string; kind: "flow" | "tool"; start?: boolean; end?: boolean };
type Tag = { x: number; y: number; text: string; anchor: "start" | "end" };

function Node({ lang, n, note }: { lang: Language; n: StackNode; note?: string }) {
  return (
    <div className={n.tech ? s.node : `${s.node} ${s.nodeBare}`}>
      <span className={s.nodeMark}>
        <StackIcon icon={n.icon} size={22} />
      </span>
      <span className={s.nodeRole}>{n.role}</span>
      {n.tech ? <span className={s.nodeTech}>{words[lang].list(n.tech)}</span> : null}
      {n.aside ? <span className={f.aside}>{n.aside}</span> : null}
      {note ? <span className={f.note}>{note}</span> : null}
    </div>
  );
}

const rel = (b: Base) => b.rel;

export function StackFigure({ lang, stack }: { lang: Language; stack: Stack }) {
  const id = useId().replace(/:/g, "");
  const box = useRef<HTMLDivElement>(null);
  const [art, setArt] = useState<{ wires: Wire[]; tags: Tag[]; frame: Box | null; vertical: boolean }>({
    wires: [],
    tags: [],
    frame: null,
    vertical: false,
  });
  const { host, span, tools } = useMemo(() => {
    const base = stack.base ?? [];
    const hostAt = base.findIndex((b) => b.rel && "hosts" in b.rel);
    const host = hostAt >= 0 ? base[hostAt] : null;
    const span = host?.rel && "hosts" in host.rel ? host.rel.hosts : null;
    const tools = base.map((b, i) => ({ b, i })).filter(({ i }) => i !== hostAt);
    return { host, span, tools };
  }, [stack]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const draw = () => {
      const o = el.getBoundingClientRect();
      const rect = (q: Element | null): Box | null => {
        if (!q) return null;
        const r = q.getBoundingClientRect();
        return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
      };
      const steps = [...el.querySelectorAll(`[data-step]`)].map(rect) as Box[];
      const toolBox = (i: number) => rect(el.querySelector(`[data-tool="${i}"]`));
      const vertical = steps.length > 1 && steps[1].y >= steps[0].y + steps[0].h - 1;
      const wires: Wire[] = [];
      const tags: Tag[] = [];
      for (let k = 1; k < steps.length; k++) {
        const a = steps[k - 1];
        const b = steps[k];
        if (vertical) {
          const x = a.x + 22;
          wires.push({ d: `M${x} ${a.y + a.h + 3}V${b.y - 3}`, kind: "flow", end: true });
        } else {
          const y = b.y + b.h / 2;
          wires.push({ d: `M${a.x + a.w + 3} ${y}H${b.x - 3}`, kind: "flow", end: true });
        }
      }
      let frame: Box | null = null;
      if (span) {
        const inside = steps.slice(span[0], span[1] + 1);
        const x0 = Math.min(...inside.map((r) => r.x));
        const y0 = Math.min(...inside.map((r) => r.y));
        const x1 = Math.max(...inside.map((r) => r.x + r.w));
        const y1 = Math.max(...inside.map((r) => r.y + r.h));
        const side = vertical ? 10 : 12;
        frame = { x: x0 - side, y: y0 - 40, w: x1 - x0 + side * 2, h: y1 - y0 + 52 };
      }
      const gutter = o.width - 10;
      let lane = 0;
      for (const { b, i } of tools) {
        const r = rel(b);
        const t = toolBox(i);
        if (!r || !("col" in r) || !t) continue;
        const back = !!r.back;
        if ("node" in r.to || "host" in r.to) {
          const targets: Box[] = "node" in r.to ? r.to.node.map((n) => steps[n]) : frame ? [frame] : [];
          if (vertical) {
            const gx = gutter - lane * 8;
            lane++;
            for (const g of targets) {
              const ty = g.y + Math.min(g.h / 2, 26);
              wires.push({
                d: `M${t.x + t.w + 2} ${t.y + t.h / 2}H${gx}V${ty}H${g.x + g.w + 3}`,
                kind: "tool",
                end: !back,
                start: back,
              });
            }
          } else {
            const tx = t.x + t.w / 2;
            const midY = t.y - 26;
            for (const g of targets) {
              const center = g.x + g.w / 2;
              const gx =
                "node" in r.to
                  ? targets.length > 1 && Math.abs(center - tx) > 1
                    ? center + (tx > center ? 18 : -18)
                    : center
                  : Math.min(Math.max(tx, g.x + 24), g.x + g.w - 24);
              const gy = g.y + g.h + 3;
              const d = Math.abs(gx - tx) < 1 ? `M${tx} ${t.y - 3}V${gy}` : `M${tx} ${t.y - 3}V${midY}H${gx}V${gy}`;
              wires.push({ d, kind: "tool", end: !back, start: back });
            }
            if (r.label) {
              let tw = 0;
              for (const ch of r.label) tw += ch.charCodeAt(0) > 255 ? 14 : 7.7;
              const right = tx + 8 + tw <= o.width;
              tags.push({ x: right ? tx + 8 : tx - 8, y: t.y - 8, text: r.label, anchor: right ? "start" : "end" });
            }
          }
        } else {
          const u = toolBox(r.to.base);
          if (!u) continue;
          if (vertical) {
            const gx = gutter - lane * 8;
            lane++;
            wires.push({
              d: `M${t.x + t.w + 2} ${t.y + t.h / 2}H${gx}V${u.y + u.h / 2}H${u.x + u.w + 3}`,
              kind: "tool",
              end: !back,
              start: back,
            });
          } else {
            const y = t.y + t.h / 2;
            const left = t.x < u.x;
            const x0 = left ? t.x + t.w + 3 : t.x - 3;
            const x1 = left ? u.x - 3 : u.x + u.w + 3;
            wires.push({ d: `M${x0} ${y}H${x1}`, kind: "tool", end: !back, start: back });
          }
        }
      }
      setArt({ wires, tags, frame, vertical });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    document.fonts?.ready.then(draw);
    return () => ro.disconnect();
  }, [span, tools]);

  return (
    <div className={s.stack} data-reveal>
      <div ref={box} className={f.fig} data-host={host ? "" : undefined} style={{ "--n": stack.flow.length }}>
        {art.frame && host ? (
          <span
            className={f.frame}
            style={{ left: art.frame.x, top: art.frame.y, width: art.frame.w, height: art.frame.h }}
            aria-hidden="true"
          />
        ) : null}
        {art.frame && host ? (
          <span className={f.hostTag} style={{ left: art.frame.x + (art.vertical ? 40 : 12), top: art.frame.y + 9 }}>
            <StackIcon icon={host.icon} size={18} />
            <span className={f.hostRole}>{host.label}</span>
            <b>{words[lang].list(host.tech)}</b>
          </span>
        ) : null}
        <ol className={f.flow}>
          {stack.flow.map((step, i) => (
            <li
              key={i}
              data-step={i}
              data-host-start={span && i === span[0] ? "" : undefined}
              className={Array.isArray(step) ? s.stackPair : undefined}
              style={{ "--col": i + 1, "--i": i }}
            >
              {Array.isArray(step) ? (
                step.map((n) => <Node key={n.role} lang={lang} n={n} />)
              ) : (
                <Node lang={lang} n={step} />
              )}
            </li>
          ))}
        </ol>
        {tools.length ? (
          <ul className={f.tools}>
            {tools.map(({ b, i }) => {
              const r = rel(b);
              return (
                <li key={b.label} data-tool={i} style={{ "--col": (r && "col" in r ? r.col : 0) + 1 }}>
                  <Node
                    lang={lang}
                    n={{ role: b.label, tech: b.tech, icon: b.icon, aside: b.aside }}
                    note={r && "label" in r ? r.label : undefined}
                  />
                </li>
              );
            })}
          </ul>
        ) : null}
        <svg className={f.wires} aria-hidden="true">
          <defs>
            <marker
              id={`${id}a`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M1 1L8 5L1 9" className={f.head} />
            </marker>
            <marker
              id={`${id}b`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M1 1L8 5L1 9" className={f.headTool} />
            </marker>
          </defs>
          {art.wires.map((w, k) => (
            <path
              key={k}
              d={w.d}
              className={w.kind === "flow" ? f.flowWire : f.toolWire}
              markerEnd={w.end ? `url(#${id}${w.kind === "flow" ? "a" : "b"})` : undefined}
              markerStart={w.start ? `url(#${id}b)` : undefined}
            />
          ))}
          {art.tags.map((t, k) => (
            <text key={k} x={t.x} y={t.y} textAnchor={t.anchor} className={f.tag}>
              {t.text}
            </text>
          ))}
        </svg>
        {/* 処理の流れを、点が1つ矢印をたどって見せる。動きは CSS が決める */}
        {art.wires
          .filter((w) => w.kind === "flow")
          .map((w, k) => (
            <span key={k} className={f.dot} style={{ offsetPath: `path("${w.d}")`, "--k": k }} aria-hidden="true" />
          ))}
      </div>
    </div>
  );
}
