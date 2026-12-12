"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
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

/** 「動きを減らす」設定か */
export function useStill() {
  return useSyncExternalStore(
    onMotionChange,
    () => matchMedia(motionQuery).matches,
    () => false,
  );
}

export type Script = {
  wait: (ms: number) => Promise<void>;
  tap: (target: string) => Promise<void>;
  point: (target: string) => Promise<void>;
  type: (value: string, set: (v: string) => void, pace?: number) => Promise<void>;
  leave: () => void;
};

type Task = { id: number; until: number; run: () => void; script?: (e: Error) => void };

// デモの時計。デモの中の待ち（later）も、自動で操作する台本の待ちも、この時計で進める。
// 時計は、画面に見えていて、一時停止していないときだけ進むので、一時停止するとデモの中のすべてが止まる
export class Clock {
  now = 0;
  private seq = 0;
  private tasks: Task[] = [];

  later = (ms: number, run: () => void) => this.add(ms, run).id;
  cancel = (id: number | undefined) => {
    this.tasks = this.tasks.filter((t) => t.id !== id);
  };
  /** デモが積んだ待ちをすべて消す。台本の待ちは残す */
  clear = () => {
    this.tasks = this.tasks.filter((t) => t.script);
  };

  add(ms: number, run: () => void, script?: (e: Error) => void) {
    const task = { id: ++this.seq, until: this.now + ms, run, script };
    this.tasks.push(task);
    return task;
  }
  stopScript(error: Error) {
    const stopped = this.tasks.filter((t) => t.script);
    this.tasks = this.tasks.filter((t) => !t.script);
    for (const t of stopped) t.script?.(error);
  }
  next() {
    return this.tasks.length ? Math.min(...this.tasks.map((t) => t.until)) : undefined;
  }
  pending() {
    return this.tasks.some((t) => !t.script);
  }
  /** to の時刻まで進め、その間に来た待ちを、来た順に流す */
  runTo(to: number) {
    for (let guard = 0; guard < 1000; guard++) {
      const due = this.tasks.filter((t) => t.until <= to).sort((a, b) => a.until - b.until || a.id - b.id)[0];
      if (!due) break;
      this.tasks = this.tasks.filter((t) => t !== due);
      this.now = Math.max(this.now, due.until);
      due.run();
    }
    this.now = Math.max(this.now, to);
  }
}

export function useClock() {
  const [clock] = useState(() => new Clock());
  useEffect(() => clock.clear, [clock]);
  return clock;
}

// 読み上げは、見る人が自分で操作し始めてから。自動で動いているあいだに読み上げ続けない
const Manual = createContext(false);

export function Status({
  as: Tag = "span",
  className,
  children,
}: {
  as?: "span" | "div";
  className?: string;
  children: ReactNode;
}) {
  const manual = useContext(Manual);
  return (
    <Tag className={className} role={manual ? "status" : undefined}>
      {children}
    </Tag>
  );
}

type Spot = { x: number; y: number };

export function Stage({
  lang,
  caption,
  clock,
  pointer = "mouse",
  script,
  reset,
  className,
  children,
}: {
  lang: Language;
  caption: string;
  clock: Clock;
  pointer?: "mouse" | "touch";
  script: (s: Script) => Promise<void>;
  reset: () => void;
  className?: string;
  children: ReactNode;
}) {
  const t = text[lang];
  const stage = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const scriptRef = useRef(script);
  const resetRef = useRef(reset);
  const shownRef = useRef(false);
  const [inView, setInView] = useState(false);
  const [pageShown, setPageShown] = useState(true);
  const [paused, setPaused] = useState(false);
  const [taken, setTaken] = useState(false);
  // 「動きを減らす」設定では、台本を一瞬で流し、終わりの画面から見せる
  const [skipping, setSkipping] = useState(false);
  const still = useStill();
  const manual = taken || still;
  const [spot, setSpot] = useState<Spot & { ms: number }>({ x: 0, y: 0, ms: 0 });
  const here = useRef<Spot>({ x: 0, y: 0 });
  const [shown, setShown] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [ripple, setRipple] = useState<(Spot & { id: number }) | null>(null);
  const ticking = inView && pageShown && !paused && !skipping;
  const playing = ticking && !manual;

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
    clock.stopScript(new Stopped());
  }, [clock]);

  useEffect(() => {
    if (!ticking) return;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      clock.runTo(clock.now + Math.min(now - last, 64));
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ticking, clock]);

  const tools = useCallback(
    (id: number, fast: boolean): Script => {
      const wait = (ms: number) =>
        new Promise<void>((resolve, reject) => {
          if (run.current !== id) return reject(new Stopped());
          clock.add(ms, resolve, reject);
        });
      const find = (target: string) => stage.current?.querySelector<HTMLElement>(`[data-demo="${target}"]`) ?? null;
      const at = (el: HTMLElement): Spot => {
        const s = stage.current!.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
      };
      const point = async (target: string) => {
        const el = find(target);
        if (!el || fast) return;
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
        if (fast) {
          el.click();
          await wait(0);
          return;
        }
        await point(target);
        setPressed(true);
        await wait(130);
        setRipple({ ...at(el), id: clock.now });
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
      return { wait, tap, point, type, leave };
    },
    [clock, pointer, show],
  );

  const start = useCallback(() => {
    stop();
    const id = run.current;
    const s = tools(id, false);
    (async () => {
      try {
        for (;;) {
          await s.wait(500);
          await scriptRef.current(s);
          await s.wait(1400);
          show(false);
          await s.wait(2400);
          resetRef.current();
          await s.wait(900);
        }
      } catch (e) {
        if (!(e instanceof Stopped)) throw e;
      }
    })();
  }, [show, stop, tools]);

  // 台本を、時計を飛ばしながら1コマに1歩ずつ流す。1歩ごとに画面を描かせないと、次に押すボタンがまだ無い
  const skip = useCallback(() => {
    stop();
    const id = run.current;
    let done = false;
    let frame = 0;
    let steps = 0;
    const step = () => {
      const next = clock.next();
      const left = !done || clock.pending();
      if (run.current !== id || !left || next === undefined || steps++ > 600) {
        setSkipping(false);
        return;
      }
      clock.runTo(next);
      frame = requestAnimationFrame(step);
    };
    // 先に動きを止める印を付け、描き終えてから台本を流す
    frame = requestAnimationFrame(() => {
      setSkipping(true);
      frame = requestAnimationFrame(() => {
        scriptRef
          .current(tools(id, true))
          .catch((e) => {
            if (!(e instanceof Stopped)) throw e;
          })
          .finally(() => (done = true));
        step();
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      setSkipping(false);
    };
  }, [clock, stop, tools]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    const onVisibility = () => setPageShown(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    const cancel = still ? skip() : (start(), undefined);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      cancel?.();
      stop();
    };
  }, [start, skip, stop, still]);

  const takeOver = (e: PointerEvent | KeyboardEvent | FocusEvent) => {
    if (manual || !e.nativeEvent.isTrusted) return;
    stop();
    setTaken(true);
    setPressed(false);
    show(false);
  };
  // キーボードで中に入ったら、自動の操作を止める。見ている人の操作と、台本の操作が混ざらないように
  const focusIn = (e: FocusEvent) => {
    if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) takeOver(e);
  };

  const replay = () => {
    resetRef.current();
    clock.clear();
    setPaused(false);
    if (still) {
      skip();
      return;
    }
    setTaken(false);
    start();
  };

  return (
    <>
      <div
        ref={stage}
        className={cx(styles.stage, className)}
        data-paused={(!playing && !manual) || undefined}
        data-skipping={skipping || undefined}
        onPointerDownCapture={takeOver}
        onKeyDownCapture={takeOver}
        onFocusCapture={focusIn}
      >
        <Manual value={manual && !skipping}>{children}</Manual>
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
