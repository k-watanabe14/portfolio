"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import styles from "./demo.module.css";

const text = byLanguage(
  { pause: "一時停止", play: "再生", replay: "もう一度" },
  { en: { pause: "Pause", play: "Play", replay: "Replay" } },
);

class Stopped extends Error {}

const motionQuery = "(prefers-reduced-motion: reduce)";
const onMotionChange = (fn: () => void) => {
  const m = matchMedia(motionQuery);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};

export type Script = {
  wait: (ms: number) => Promise<void>;
  tap: (target: string) => Promise<void>;
  point: (target: string) => Promise<void>;
  type: (value: string, set: (v: string) => void, pace?: number) => Promise<void>;
  leave: () => void;
};

type Waiter = { until: number; resolve: () => void; reject: (e: Error) => void };
type Spot = { x: number; y: number };

export function Stage({
  lang,
  caption,
  pointer = "mouse",
  script,
  reset,
  className,
  children,
}: {
  lang: Language;
  caption: string;
  pointer?: "mouse" | "touch";
  script: (s: Script) => Promise<void>;
  reset: () => void;
  className?: string;
  children: ReactNode;
}) {
  const t = text[lang];
  const stage = useRef<HTMLDivElement>(null);
  const clock = useRef({ now: 0, last: 0, frame: 0, waiters: [] as Waiter[] });
  const run = useRef(0);
  const scriptRef = useRef(script);
  const resetRef = useRef(reset);
  const shownRef = useRef(false);
  const [inView, setInView] = useState(false);
  const [pageShown, setPageShown] = useState(true);
  const [paused, setPaused] = useState(false);
  const [taken, setTaken] = useState(false);
  const still = useSyncExternalStore(
    onMotionChange,
    () => matchMedia(motionQuery).matches,
    () => false,
  );
  const manual = taken || still;
  const [spot, setSpot] = useState<Spot & { ms: number }>({ x: 0, y: 0, ms: 0 });
  const here = useRef<Spot>({ x: 0, y: 0 });
  const [shown, setShown] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [ripple, setRipple] = useState<(Spot & { id: number }) | null>(null);
  const playing = inView && pageShown && !paused && !manual;

  useEffect(() => {
    scriptRef.current = script;
    resetRef.current = reset;
  }, [script, reset]);

  const show = useCallback((on: boolean) => {
    shownRef.current = on;
    setShown(on);
  }, []);

  const stop = useCallback(() => {
    run.current += 1;
    const c = clock.current;
    for (const w of c.waiters) w.reject(new Stopped());
    c.waiters = [];
  }, []);

  useEffect(() => {
    const c = clock.current;
    if (!playing) return;
    c.last = performance.now();
    const tick = (now: number) => {
      c.now += Math.min(now - c.last, 64);
      c.last = now;
      const due = c.waiters.filter((w) => w.until <= c.now);
      c.waiters = c.waiters.filter((w) => w.until > c.now);
      for (const w of due) w.resolve();
      c.frame = requestAnimationFrame(tick);
    };
    c.frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(c.frame);
  }, [playing]);

  const start = useCallback(() => {
    stop();
    const id = run.current;
    const c = clock.current;
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        if (run.current !== id) return reject(new Stopped());
        c.waiters.push({ until: c.now + ms, resolve, reject });
      });
    const find = (target: string) => stage.current?.querySelector<HTMLElement>(`[data-demo="${target}"]`) ?? null;
    const at = (el: HTMLElement): Spot => {
      const s = stage.current!.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
    };
    const point = async (target: string) => {
      const el = find(target);
      if (!el) return;
      const to = at(el);
      if (pointer === "mouse" && !shownRef.current) {
        here.current = { x: to.x + 60, y: to.y + 90 };
        setSpot({ ...here.current, ms: 0 });
        await wait(40);
        show(true);
      }
      if (pointer === "touch") {
        here.current = to;
        setSpot({ ...to, ms: 0 });
        await wait(30);
        show(true);
        await wait(240);
        return;
      }
      const d = Math.hypot(to.x - here.current.x, to.y - here.current.y);
      const ms = d < 4 ? 0 : Math.round(Math.min(760, 280 + d * 0.8));
      here.current = to;
      setSpot({ ...to, ms });
      await wait(ms + 60);
    };
    const tap = async (target: string) => {
      const el = find(target);
      if (!el) return;
      await point(target);
      setPressed(true);
      await wait(130);
      setRipple({ ...at(el), id: c.now });
      el.click();
      setPressed(false);
      await wait(pointer === "mouse" ? 260 : 300);
      if (pointer === "touch") show(false);
    };
    const type = async (value: string, set: (v: string) => void, pace = 42) => {
      for (let i = 1; i <= value.length; i++) {
        set(value.slice(0, i));
        await wait(pace + ((i * 37) % 5) * 8);
      }
    };
    const leave = () => show(false);
    (async () => {
      try {
        for (;;) {
          await wait(500);
          await scriptRef.current({ wait, tap, point, type, leave });
          await wait(1400);
          show(false);
          await wait(2400);
          resetRef.current();
          await wait(900);
        }
      } catch (e) {
        if (!(e instanceof Stopped)) throw e;
      }
    })();
  }, [pointer, show, stop]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    const onVisibility = () => setPageShown(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    if (!still) start();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, [start, stop, still]);

  const takeOver = (e: PointerEvent | KeyboardEvent) => {
    if (manual || !e.nativeEvent.isTrusted) return;
    stop();
    setTaken(true);
    setPressed(false);
    show(false);
  };

  const replay = () => {
    resetRef.current();
    setPaused(false);
    setTaken(false);
    start();
  };

  return (
    <>
      <div
        ref={stage}
        className={cx(styles.stage, className)}
        data-paused={(!playing && !manual) || undefined}
        onPointerDownCapture={takeOver}
        onKeyDownCapture={takeOver}
      >
        {children}
        <span
          className={cx(
            styles.pointer,
            pointer === "touch" ? styles.touch : styles.mouse,
            shown && styles.on,
            pressed && styles.pressed,
          )}
          style={{ translate: `${spot.x}px ${spot.y}px`, transitionDuration: `${spot.ms}ms, 0.2s` }}
          aria-hidden="true"
        >
          {pointer === "mouse" ? (
            <svg width="22" height="26" viewBox="0 0 22 26">
              <path
                d="M2 1.5v19.2l5.1-4.6 3.3 7.6 3.4-1.5-3.3-7.4 6.9-.3z"
                fill="#111"
                stroke="#fff"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
        </span>
        {ripple ? (
          <span
            key={ripple.id}
            className={styles.ripple}
            style={{ left: ripple.x, top: ripple.y }}
            aria-hidden="true"
          />
        ) : null}
      </div>
      <figcaption className={styles.foot}>
        <span>{caption}</span>
        {manual ? (
          <button type="button" className={styles.control} onClick={replay}>
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2v3h-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t.replay}
          </button>
        ) : (
          <button type="button" className={styles.control} onClick={() => setPaused((p) => !p)}>
            {paused ? (
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4.5 2.8v10.4L13 8z" fill="currentColor" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4.5 3v10M11.5 3v10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            )}
            {paused ? t.play : t.pause}
          </button>
        )}
      </figcaption>
    </>
  );
}
