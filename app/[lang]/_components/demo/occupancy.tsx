"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import trackData from "./occupancy-track.json";
import { Stage, useClock, type Clock, type Script } from "./stage";
import styles from "./occupancy.module.css";
import { random } from "./random";

const text = byLanguage(
  {
    caption: "映像と画面はイメージです",
    address: "在室状況",
    office: "オフィス",
    floor: "フロアマップ",
    camera: "カメラ1",
    detect: ["人を検出", ""],
    detecting: "検出中",
    detected: "検出",
    unit: "人",
    all: "すべて",
    free: "空き",
    inUse: "使用中",
    ac: "空調",
    levels: ["オフ", "弱", "中", "強"],
    now: "今",
    trend: (room: string) => `${room}の在室人数と空調の推移`,
    sep: "、",
    people: (n: number): string => (n > 0 ? "人" : ""),
    acState: (level: string) => `、空調は${level}`,
    alt: "カメラの映像のイメージ。オフィスの席で働く人たちを、人として検出し、枠で追う",
    rooms: { a: "執務室A", b: "執務室B", m1: "会議室1", m2: "会議室2", m3: "会議室3" },
  },
  {
    en: {
      caption: "Illustrative video and screens",
      address: "Occupancy",
      office: "Office",
      floor: "Floor map",
      camera: "Camera 1",
      detect: ["Detect", " people"],
      detecting: "Detecting",
      detected: "Detected",
      unit: "people",
      all: "All",
      free: "Free",
      inUse: "In use",
      ac: "AC",
      levels: ["Off", "Low", "Medium", "High"],
      now: "Now",
      trend: (room: string) => `Occupancy and AC of ${room}`,
      sep: ", ",
      people: (n: number) => (n === 1 ? " person" : " people"),
      acState: (level: string) => `, AC ${level.toLowerCase()}`,
      alt: "Illustrative camera view of an office, with the people at their desks detected and tracked as people",
      rooms: { a: "Work area A", b: "Work area B", m1: "Room 1", m2: "Room 2", m3: "Room 3" },
    },
  },
);

const threshold = 0.5;
type Track = { fps: number; frames: [number, number, number, number, number, number][][] };
type Live = { id: number; x: number; y: number; w: number; h: number; c: number };
const track = trackData as Track;

function boxesAt(time: number): Live[] {
  const n = track.frames.length;
  const f = Math.max(0, time) * track.fps;
  const i = Math.floor(f) % n;
  const k = f - Math.floor(f);
  const next = new Map(track.frames[(i + 1) % n].map((b) => [b[0], b]));
  return track.frames[i].map(([id, x, y, w, h, c]) => {
    const b = next.get(id);
    const mix = (a: number, z: number) => (b ? a + (z - a) * k : a);
    return b
      ? { id, x: mix(x, b[1]), y: mix(y, b[2]), w: mix(w, b[3]), h: mix(h, b[4]), c: mix(c, b[5]) }
      : { id, x, y, w, h, c };
  });
}
const countOf = (boxes: Live[]) => boxes.filter((b) => b.c >= threshold).length;
const peak = Math.max(...track.frames.map((f) => f.filter((b) => b[5] >= threshold).length));

type RoomId = "a" | "b" | "m1" | "m2" | "m3";
const roomIds: RoomId[] = ["a", "m1", "m2", "b", "m3"];

const past = 31;
const ticks = 14;
const total = past + ticks;
const startMinute = 10;

const series = ((): Record<RoomId, number[]> => {
  const r = random(23);
  const walk = (start: number, lo: number, hi: number, n: number) => {
    let v = start;
    return Array.from({ length: n }, (_, i) => {
      if (i) {
        const x = r();
        if (x < 0.16 && v > lo) v -= 1;
        else if (x > 0.84 && v < hi) v += 1;
      }
      return v;
    });
  };
  const meeting = (from: number, to: number, size: number) => {
    const stays = Array.from({ length: size }, () => [from + Math.floor(r() * 3), to - Math.floor(r() * 4)]);
    return Array.from({ length: total }, (_, i) => stays.filter(([a, b]) => a <= i && i < b).length);
  };
  return {
    a: walk(5, 3, 7, past - 1),
    b: walk(3, 2, 6, total),
    m1: meeting(4, 36, 3),
    m2: meeting(-20, 10, 2),
    m3: meeting(14, 90, 2),
  };
})();

const valueAt = (id: RoomId, i: number, sampled: number[]) => {
  if (id !== "a" || i < past - 1) return series[id][i];
  if (!sampled.length) return series.a[past - 2];
  return sampled[Math.min(i - (past - 1), sampled.length - 1)];
};

type Seat = [number, number];
const furniture: Record<RoomId, { view: string; tables: [number, number, number, number][]; seats: Seat[] }> = {
  a: {
    view: "0 0 100 56",
    tables: [
      [10, 4, 80, 9],
      [10, 43, 80, 9],
    ],
    seats: [
      [18, 20],
      [34, 20],
      [50, 20],
      [66, 20],
      [82, 20],
      [18, 36],
      [34, 36],
      [50, 36],
      [66, 36],
      [82, 36],
    ],
  },
  b: {
    view: "0 0 120 30",
    tables: [[8, 3, 104, 9]],
    seats: [
      [16, 21],
      [32, 21],
      [48, 21],
      [64, 21],
      [80, 21],
      [96, 21],
    ],
  },
  m1: {
    view: "11 0 38 34",
    tables: [[14, 11, 32, 12]],
    seats: [
      [20, 5],
      [30, 5],
      [40, 5],
      [20, 29],
      [30, 29],
      [40, 29],
    ],
  },
  m2: {
    view: "11 0 38 34",
    tables: [[14, 11, 32, 12]],
    seats: [
      [20, 5],
      [30, 5],
      [40, 5],
      [20, 29],
      [30, 29],
      [40, 29],
    ],
  },
  m3: {
    view: "11 0 38 34",
    tables: [[14, 11, 32, 12]],
    seats: [
      [20, 5],
      [30, 5],
      [40, 5],
      [20, 29],
      [30, 29],
      [40, 29],
    ],
  },
};
const seatOrder: Record<RoomId, number[]> = {
  a: [1, 7, 3, 5, 9, 0, 8, 2, 6, 4],
  b: [0, 2, 3, 5, 1, 4],
  m1: [1, 4, 0, 5, 2, 3],
  m2: [0, 4, 2, 3, 1, 5],
  m3: [1, 4, 0, 5, 2, 3],
};

type Level = 0 | 1 | 2 | 3;
const levelOf = (id: RoomId, n: number): Level => {
  const seats = furniture[id].seats.length;
  if (n <= 0) return 0;
  if (n <= seats / 3) return 1;
  if (n <= (seats * 2) / 3) return 2;
  return 3;
};
const fanClass = [styles.fanOff, styles.fanLow, styles.fanMid, styles.fanHigh];
const bandClass = [styles.bandOff, styles.bandLow, styles.bandMid, styles.bandHigh];

const areaClass: Record<RoomId, string> = {
  a: styles.areaA,
  b: styles.areaB,
  m1: styles.areaM1,
  m2: styles.areaM2,
  m3: styles.areaM3,
};

type Phase = "idle" | "scan" | "boxes" | "done";
type Fly = { x0: number; y0: number; x1: number; y1: number; n: number; id: number };

const blade = "M12 10.2c-1.1-3.3-.4-6.4 2.2-7 2.3-.5 3.6 2 2.3 4-1 1.5-2.6 2.5-4.5 3z";

function Fan({ level }: { level: Level }) {
  return (
    <svg viewBox="0 0 24 24" className={cx(styles.fan, fanClass[level])} aria-hidden="true">
      <g className={styles.blades}>
        {[0, 120, 240].map((r) => (
          <path key={r} d={blade} transform={`rotate(${r} 12 12)`} />
        ))}
      </g>
      <circle cx="12" cy="12" r="2.1" />
    </svg>
  );
}

function Line({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const icons = {
  camera:
    "M3.5 8.2A1.7 1.7 0 0 1 5.2 6.5h8.6a1.7 1.7 0 0 1 1.7 1.7v7.6a1.7 1.7 0 0 1-1.7 1.7H5.2a1.7 1.7 0 0 1-1.7-1.7zM15.5 10.4l4.2-2.6a.5.5 0 0 1 .8.4v7.6a.5.5 0 0 1-.8.4l-4.2-2.6",
  clock: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 1.8",
  building:
    "M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 15 5v15.5M15 9.5h3a1.5 1.5 0 0 1 1.5 1.5v9.5M3.5 20.5h17M8.5 7.5h3M8.5 11h3M8.5 14.5h3",
} as const;

function Trend({
  id,
  now,
  sampled,
  label,
  t,
}: {
  id: RoomId;
  now: number;
  sampled: number[];
  label: string;
  t: (typeof text)["ja"];
}) {
  const values = Array.from({ length: now + 1 }, (_, i) => valueAt(id, i, sampled));
  const top = Math.max(...series[id], id === "a" ? peak : 0, 5) + 1;
  const y = (v: number) => 10 - (v / top) * 10;
  let line = `M0 ${y(values[0])}`;
  values.forEach((v, i) => {
    if (i) line += `H${i}V${y(v)}`;
  });
  const area = `${line}V10H0Z`;
  const runs: { from: number; to: number; level: Level }[] = [];
  for (let i = 0; i < now; i++) {
    const level = levelOf(id, values[i]);
    const last = runs.at(-1);
    if (last && last.level === level) last.to = i + 1;
    else runs.push({ from: i, to: i + 1, level });
  }
  const at = (i: number) => `${(i / (total - 1)) * 100}%`;
  const clock = (i: number) => `${startMinute}:${String(10 + i).padStart(2, "0")}`;
  return (
    <div className={styles.trend} role="img" aria-label={label}>
      <div className={styles.plot}>
        <svg viewBox={`0 0 ${total - 1} 10`} preserveAspectRatio="none" className={styles.plotSvg} aria-hidden="true">
          <path d={area} className={styles.area} />
          <path d={line} className={styles.step} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className={styles.nowLine} style={{ left: at(now) }} aria-hidden="true" />
        <span className={styles.nowDot} style={{ left: at(now), top: `${y(values[now]) * 10}%` }} aria-hidden="true" />
      </div>
      <svg viewBox={`0 0 ${total - 1} 1`} preserveAspectRatio="none" className={styles.band} aria-hidden="true">
        {runs.map((r) => (
          <rect key={r.from} x={r.from} y="0" width={r.to - r.from} height="1" className={bandClass[r.level]} />
        ))}
      </svg>
      <span className={styles.axis} aria-hidden="true">
        <span style={{ left: 0 }}>{clock(0)}</span>
        <span style={{ left: at(20) }}>{clock(20)}</span>
        <span className={styles.axisNow} style={{ left: at(now) }}>
          {t.now}
        </span>
      </span>
    </div>
  );
}

function Camera({
  t,
  clock,
  phase,
  run,
  onDetect,
  onCount,
  numberRef,
}: {
  t: (typeof text)["ja"];
  clock: Clock;
  phase: Phase;
  run: number;
  onDetect: () => void;
  onCount: (n: number) => void;
  numberRef: RefObject<HTMLElement | null>;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState(() => boxesAt(0));
  const busy = phase === "scan" || phase === "boxes";
  const tracking = phase === "boxes" || phase === "done";

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = -1;
    let moved = -Infinity;
    let shown = -1;
    let count = -1;
    const tick = (ms: number) => {
      if (clock.now !== last) {
        last = clock.now;
        moved = ms;
      }
      const running = !still && ms - moved < 150;
      if (running && el.paused) el.play().catch(() => {});
      else if (!running && !el.paused) el.pause();
      const time = still ? 0 : el.currentTime;
      if (time !== shown) {
        shown = time;
        const boxes = boxesAt(time);
        setLive(boxes);
        const n = countOf(boxes);
        if (n !== count) {
          count = n;
          onCount(n);
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [clock, onCount]);

  return (
    <>
      <div className={styles.view}>
        <video
          ref={video}
          src="/videos/cases/occupancy.mp4"
          poster="/videos/cases/occupancy.jpg"
          className={styles.video}
          muted
          loop
          playsInline
          preload="auto"
          aria-label={t.alt}
        />
        {phase === "scan" ? (
          <span key={run} className={styles.scan} aria-hidden="true">
            <i />
          </span>
        ) : null}
        {tracking
          ? live.map((b) => (
              <span
                key={`${run}-${b.id}`}
                className={cx(styles.box, b.c < threshold ? styles.boxOut : b.c < 0.8 && styles.boxLow)}
                style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
                aria-hidden="true"
              >
                {b.c >= threshold ? (
                  <span className={styles.tag}>
                    <span className={styles.tagWord}>person </span>
                    {b.c.toFixed(2)}
                  </span>
                ) : null}
              </span>
            ))
          : null}
        <span className={styles.feed}>
          <Line d={icons.camera} />
          {t.rooms.a}
          <span className={styles.muted}>{t.camera}</span>
        </span>
        <button type="button" className={styles.detect} onClick={onDetect} disabled={busy} data-demo="detect">
          {busy ? <span className={styles.spin} aria-hidden="true" /> : <Glyph name="play" stroke={2} />}
          {busy ? (
            t.detecting
          ) : (
            <span>
              {t.detect[0]}
              <span className={styles.detectMore}>{t.detect[1]}</span>
            </span>
          )}
        </button>
      </div>

      <div className={styles.stats}>
        <span className={styles.stat}>
          <small>{t.detected}</small>
          <span className={styles.big} ref={numberRef}>
            <b key={tracking ? "on" : "none"} className={styles.pop}>
              {tracking ? countOf(live) : "—"}
            </b>
            {t.unit}
          </span>
        </span>
      </div>
    </>
  );
}

export function OccupancyDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const [phase, setPhase] = useState<Phase>("idle");
  const [run, setRun] = useState(0);
  const [sampled, setSampled] = useState<number[]>([]);
  const [pulse, setPulse] = useState(0);
  const [fly, setFly] = useState<Fly | null>(null);
  const [minute, setMinute] = useState(0);
  const [sel, setSel] = useState<RoomId>("a");
  const [filter, setFilter] = useState<"all" | "free">("all");
  const app = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLElement>(null);
  const roomA = useRef<HTMLButtonElement>(null);
  const countRef = useRef(countOf(boxesAt(0)));
  const clockOn = useRef(false);
  const timer = useClock();
  const { later, clear } = timer;

  const onCount = useCallback((n: number) => {
    countRef.current = n;
  }, []);

  const send = useCallback(() => {
    const box = app.current?.getBoundingClientRect();
    const from = numberRef.current?.getBoundingClientRect();
    const to = roomA.current?.getBoundingClientRect();
    if (!box || !from || !to) return;
    const n = countRef.current;
    setFly({
      x0: from.left - box.left + from.width / 2,
      y0: from.top - box.top + from.height / 2,
      x1: to.left - box.left + to.width / 2,
      y1: to.top - box.top + to.height / 2,
      n,
      id: Date.now(),
    });
    later(820, () => {
      setFly(null);
      setSampled((s) => [...s.slice(0, Math.max(0, s.length - 1)), n]);
      setPulse((p) => p + 1);
    });
  }, [later]);

  const detect = useCallback(() => {
    setRun((n) => n + 1);
    setPhase("scan");
    const scan = 1300;
    later(scan, () => setPhase("boxes"));
    const doneAt = scan + 900;
    later(doneAt, () => setPhase("done"));
    later(doneAt + 260, send);
    if (!clockOn.current) {
      clockOn.current = true;
      for (let k = 1; k <= ticks; k++)
        later(doneAt + 3300 + (k - 1) * 330, () => {
          setMinute(k);
          setSampled((s) => [...s, countRef.current]);
        });
    }
  }, [later, send]);

  const reset = useCallback(() => {
    clear();
    clockOn.current = false;
    setPhase("idle");
    setSampled([]);
    setFly(null);
    setMinute(0);
    setSel("a");
    setFilter("all");
  }, [clear]);

  const script = useCallback(async (s: Script) => {
    await s.wait(700);
    await s.tap("detect");
    await s.wait(4000);
    await s.tap("room-m1");
    await s.wait(6200);
    await s.tap("filter-free");
    await s.wait(3000);
  }, []);

  const now = past - 1 + minute;
  const busy = phase === "scan" || phase === "boxes";
  const value = (id: RoomId) => valueAt(id, now, sampled);
  const freeCount = roomIds.filter((id) => value(id) === 0).length;
  const time = `${startMinute}:${String(40 + minute).padStart(2, "0")}`;
  const selLevel = levelOf(sel, value(sel));

  return (
    <Stage lang={lang} caption={t.caption} clock={timer} script={script} reset={reset}>
      <Browser address={t.address} className={styles.window}>
        <div className={styles.app} ref={app}>
          <div className={styles.bar}>
            <span className={styles.place}>
              <Line d={icons.building} className={styles.barIcon} />
              {t.office}
              <Glyph name="down" stroke={2.2} className={styles.caret} />
            </span>
            <span className={styles.clock}>
              <Line d={icons.clock} className={styles.barIcon} />
              <span key={time} className={styles.roll}>
                {time}
              </span>
            </span>
          </div>

          <div className={styles.body}>
            <section className={cx(styles.card, styles.camCard)}>
              <Camera
                t={t}
                clock={timer}
                phase={phase}
                run={run}
                onDetect={detect}
                onCount={onCount}
                numberRef={numberRef}
              />
            </section>

            <section className={cx(styles.card, styles.floorCard)}>
              <div className={styles.cardHead}>
                <b>{t.floor}</b>
                <span className={cx(styles.seg, filter === "free" && styles.segFree)} role="group" aria-label={t.floor}>
                  <span className={styles.segThumb} aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    aria-pressed={filter === "all"}
                    data-demo="filter-all"
                  >
                    {t.all}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter("free")}
                    aria-pressed={filter === "free"}
                    data-demo="filter-free"
                  >
                    {t.free}
                    <span key={freeCount} className={styles.segCount}>
                      {freeCount}
                    </span>
                  </button>
                </span>
              </div>

              <div className={styles.plan}>
                {roomIds.map((id) => {
                  const n = value(id);
                  const level = levelOf(id, n);
                  const f = furniture[id];
                  const taken = new Set(seatOrder[id].slice(0, n));
                  return (
                    <button
                      key={id}
                      type="button"
                      ref={id === "a" ? roomA : undefined}
                      className={cx(
                        styles.room,
                        areaClass[id],
                        n > 0 ? styles.busy : styles.free,
                        sel === id && styles.roomOn,
                        filter === "free" && (n > 0 ? styles.dim : styles.lit),
                      )}
                      onClick={() => setSel(id)}
                      aria-pressed={sel === id}
                      data-demo={`room-${id}`}
                    >
                      <span className={styles.roomHead}>
                        <span className={styles.roomName}>{t.rooms[id]}</span>
                        <span className="visually-hidden">{t.sep}</span>
                        <Fan level={level} />
                      </span>
                      <svg viewBox={f.view} className={styles.furniture} aria-hidden="true">
                        {f.tables.map(([x, y, w, h]) => (
                          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="3" className={styles.table} />
                        ))}
                        {f.seats.map(([x, y], i) => (
                          <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r="3.6"
                            className={cx(styles.seat, taken.has(i) && styles.seatOn)}
                          />
                        ))}
                      </svg>
                      <span className={styles.roomFoot}>
                        {n > 0 ? (
                          <span className={styles.headcount}>
                            <Glyph name="person" stroke={2.4} />
                            <span key={n} className={styles.pop}>
                              {n}
                            </span>
                            <span className="visually-hidden">{t.people(n)}</span>
                          </span>
                        ) : (
                          <span className={styles.freePill}>{t.free}</span>
                        )}
                        <span className="visually-hidden">{t.acState(t.levels[level])}</span>
                      </span>
                      {id === "a" ? (
                        <>
                          <span className={cx(styles.cone, busy && styles.coneOn)} aria-hidden="true" />
                          <Line d={icons.camera} className={styles.cam} />
                          {pulse ? <span key={pulse} className={styles.pulse} aria-hidden="true" /> : null}
                        </>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className={styles.detail}>
                <span className={styles.detailHead}>
                  <b>{t.rooms[sel]}</b>
                  <span className={cx(styles.status, value(sel) > 0 ? styles.statusBusy : styles.statusFree)}>
                    {value(sel) > 0 ? t.inUse : t.free}
                  </span>
                  <span className={cx(styles.acChip, selLevel > 0 && styles.acChipOn)}>
                    <Fan level={selLevel} />
                    {t.ac} {t.levels[selLevel]}
                  </span>
                </span>
                <Trend key={sel} id={sel} now={now} sampled={sampled} label={t.trend(t.rooms[sel])} t={t} />
              </div>
            </section>
          </div>

          {fly ? (
            <span
              key={fly.id}
              className={styles.packet}
              style={{
                "--x0": `${fly.x0}px`,
                "--y0": `${fly.y0}px`,
                "--x1": `${fly.x1}px`,
                "--y1": `${fly.y1}px`,
              }}
              aria-hidden="true"
            >
              <Glyph name="person" stroke={2.4} />
              {fly.n}
            </span>
          ) : null}
        </div>
      </Browser>
    </Stage>
  );
}
