"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import photo from "@/public/images/cases/occupancy.jpg";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import { Stage, type Script } from "./stage";
import styles from "./occupancy.module.css";

const text = byLanguage(
  {
    caption: "写真と画面はイメージです",
    address: "在室状況",
    office: "オフィス",
    floor: "フロアマップ",
    camera: "カメラ1",
    detect: ["人を検出", ""],
    detecting: "検出中",
    detected: "検出",
    unit: "人",
    keepCount: "映像を残さない",
    countOnly: "人数のみ",
    all: "すべて",
    free: "空き",
    inUse: "使用中",
    ac: "空調",
    on: "オン",
    off: "オフ",
    empty: (room: string) => `${room}は無人です`,
    stopAc: "空調を止める",
    now: "今",
    trend: (room: string) => `${room}の在室人数と空調の推移`,
    sep: "、",
    people: (n: number): string => (n > 0 ? "人" : ""),
    acState: (ac: boolean) => `、空調${ac ? "オン" : "オフ"}`,
    alt: "カメラの映像のイメージ。部屋の中の5人を、人として検出している",
    rooms: { a: "執務室A", b: "執務室B", m1: "会議室1", m2: "会議室2", m3: "会議室3" },
  },
  {
    en: {
      caption: "Illustrative photo and screens",
      address: "Occupancy",
      office: "Office",
      floor: "Floor map",
      camera: "Camera 1",
      detect: ["Detect", " people"],
      detecting: "Detecting",
      detected: "Detected",
      unit: "people",
      keepCount: "Discard video",
      countOnly: "Count only",
      all: "All",
      free: "Free",
      inUse: "In use",
      ac: "AC",
      on: "On",
      off: "Off",
      empty: (room: string) => `${room} is empty`,
      stopAc: "Turn off AC",
      now: "Now",
      trend: (room: string) => `Occupancy and AC of ${room}`,
      sep: ", ",
      people: (n: number) => (n === 1 ? " person" : " people"),
      acState: (ac: boolean) => `, AC ${ac ? "on" : "off"}`,
      alt: "Illustrative camera view, with the five people in the room detected as people",
      rooms: { a: "Work area A", b: "Work area B", m1: "Room 1", m2: "Room 2", m3: "Room 3" },
    },
  },
);

const threshold = 0.5;
const detections: { box: [number, number, number, number]; score: number; side?: true }[] = [
  { box: [9.7, 47.3, 11.9, 20.8], score: 0.95 },
  { box: [28.4, 47.9, 19.6, 42.0], score: 0.98 },
  { box: [1.9, 22.4, 4.0, 20.9], score: 0.27, side: true },
  { box: [54.8, 42.0, 6.0, 19.0], score: 0.91 },
  { box: [70.2, 44.0, 5.4, 14.0], score: 0.88 },
  { box: [74.0, 44.6, 3.6, 6.8], score: 0.62, side: true },
];
const counts = (shown: number) => detections.slice(0, shown).filter((d) => d.score >= threshold).length;
const headcount = counts(detections.length);

type RoomId = "a" | "b" | "m1" | "m2" | "m3";
const roomIds: RoomId[] = ["a", "m1", "m2", "b", "m3"];

const past = 31;
const ticks = 14;
const total = past + ticks;
const startMinute = 10;
const idleLimit = 3;

const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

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
  const before = walk(6, 3, 7, past - 1);
  return {
    a: [...before, ...Array.from({ length: ticks + 1 }, () => headcount)],
    b: walk(3, 2, 6, total),
    m1: meeting(4, 36, 3),
    m2: meeting(-20, 10, 2),
    m3: meeting(14, 90, 2),
  };
})();

const valueAt = (id: RoomId, i: number, detected: boolean) =>
  id === "a" && i === past - 1 && !detected ? series.a[i - 1] : series[id][i];

type Off = Partial<Record<RoomId, number>>;
const simulate = (id: RoomId, stop?: number) => {
  const ac: boolean[] = [];
  const idle: number[] = [];
  let on = false;
  let zero = 0;
  series[id].forEach((n, i) => {
    if (n > 0) {
      on = true;
      zero = 0;
    } else zero += 1;
    if (i < past - 1 && i > 0 && ac[i - 1] && idle[i - 1] >= idleLimit) on = false;
    if (i === stop) on = false;
    ac.push(on);
    idle.push(zero);
  });
  return { ac, idle };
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

const areaClass: Record<RoomId, string> = {
  a: styles.areaA,
  b: styles.areaB,
  m1: styles.areaM1,
  m2: styles.areaM2,
  m3: styles.areaM3,
};

type Phase = "idle" | "scan" | "boxes" | "done";
type Fly = { x0: number; y0: number; x1: number; y1: number; id: number };

const blade = "M12 10.2c-1.1-3.3-.4-6.4 2.2-7 2.3-.5 3.6 2 2.3 4-1 1.5-2.6 2.5-4.5 3z";

function Fan({ state, className }: { state: "on" | "off" | "stop"; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cx(
        styles.fan,
        state === "on" ? styles.fanOn : state === "stop" ? styles.fanStop : styles.fanOff,
        className,
      )}
      aria-hidden="true"
    >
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
  eyeOff:
    "M3.5 3.5l17 17M10.4 6.1A9 9 0 0 1 12 6c4.8 0 8 4 9 6-.4.8-1.3 2.2-2.7 3.5M6.7 7.6C4.7 8.9 3.4 10.8 3 12c1 2 4.2 6 9 6 1.5 0 2.9-.4 4.1-1M9.9 9.9a3 3 0 0 0 4.2 4.2",
  clock: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 1.8",
  building:
    "M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 15 5v15.5M15 9.5h3a1.5 1.5 0 0 1 1.5 1.5v9.5M3.5 20.5h17M8.5 7.5h3M8.5 11h3M8.5 14.5h3",
} as const;

function Trend({
  id,
  now,
  detected,
  ac,
  label,
  t,
}: {
  id: RoomId;
  now: number;
  detected: boolean;
  ac: boolean[];
  label: string;
  t: (typeof text)["ja"];
}) {
  const values = Array.from({ length: now + 1 }, (_, i) => valueAt(id, i, detected));
  const top = Math.max(...series[id], 5) + 1;
  const y = (v: number) => 10 - (v / top) * 10;
  let line = `M0 ${y(values[0])}`;
  values.forEach((v, i) => {
    if (i) line += `H${i}V${y(v)}`;
  });
  const area = `${line}V10H0Z`;
  const runs: { from: number; to: number; on: boolean }[] = [];
  for (let i = 0; i < now; i++) {
    const on = ac[i];
    const last = runs.at(-1);
    if (last && last.on === on) last.to = i + 1;
    else runs.push({ from: i, to: i + 1, on });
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
          <rect
            key={r.from}
            x={r.from}
            y="0"
            width={r.to - r.from}
            height="1"
            className={r.on ? styles.bandOn : styles.bandOff}
          />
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

export function OccupancyDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const [phase, setPhase] = useState<Phase>("idle");
  const [run, setRun] = useState(0);
  const [boxes, setBoxes] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [detected, setDetected] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [fly, setFly] = useState<Fly | null>(null);
  const [minute, setMinute] = useState(0);
  const [sel, setSel] = useState<RoomId>("a");
  const [filter, setFilter] = useState<"all" | "free">("all");
  const [stopping, setStopping] = useState<RoomId | null>(null);
  const [off, setOff] = useState<Off>({});
  const app = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLElement>(null);
  const roomA = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const clockOn = useRef(false);
  const noticeRef = useRef<RoomId | undefined>(undefined);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const send = useCallback(() => {
    const box = app.current?.getBoundingClientRect();
    const from = count.current?.getBoundingClientRect();
    const to = roomA.current?.getBoundingClientRect();
    if (!box || !from || !to) return;
    setFly({
      x0: from.left - box.left + from.width / 2,
      y0: from.top - box.top + from.height / 2,
      x1: to.left - box.left + to.width / 2,
      y1: to.top - box.top + to.height / 2,
      id: Date.now(),
    });
    later(820, () => {
      setFly(null);
      setDetected(true);
      setPulse((n) => n + 1);
    });
  }, [later]);

  const detect = useCallback(() => {
    setRun((n) => n + 1);
    setPhase("scan");
    setBoxes(0);
    const scan = 1300;
    detections.forEach((_, i) => later(scan + 120 + i * 230, () => setBoxes(i + 1)));
    later(scan, () => setPhase("boxes"));
    const doneAt = scan + 120 + detections.length * 230;
    later(doneAt, () => setPhase("done"));
    later(doneAt + 260, send);
    if (!clockOn.current) {
      clockOn.current = true;
      for (let k = 1; k <= ticks; k++) later(doneAt + 4700 + (k - 1) * 330, () => setMinute(k));
    }
  }, [later, send]);

  const reset = useCallback(() => {
    clear();
    clockOn.current = false;
    setPhase("idle");
    setBoxes(0);
    setHidden(false);
    setDetected(false);
    setFly(null);
    setMinute(0);
    setSel("a");
    setFilter("all");
    setStopping(null);
    setOff({});
  }, [clear]);

  const script = useCallback(async (s: Script) => {
    await s.wait(700);
    await s.tap("detect");
    await s.wait(4200);
    await s.tap("private");
    await s.wait(1200);
    await s.tap("room-m1");
    for (let n = 0; n < 80 && !noticeRef.current; n++) await s.wait(120);
    await s.wait(1800);
    await s.tap("ac-off");
    await s.wait(2400);
    await s.tap("filter-free");
    await s.wait(3000);
  }, []);

  const now = past - 1 + minute;
  const busy = phase === "scan" || phase === "boxes";
  const counted = phase === "boxes" || phase === "done";
  const shown = counts(boxes);
  const value = (id: RoomId) => valueAt(id, now, detected);
  const freeCount = roomIds.filter((id) => value(id) === 0).length;
  const time = `${startMinute}:${String(40 + minute).padStart(2, "0")}`;
  const rooms = Object.fromEntries(roomIds.map((id) => [id, simulate(id, off[id])])) as Record<
    RoomId,
    ReturnType<typeof simulate>
  >;
  const acNow = (id: RoomId) => rooms[id].ac[now];
  const notice = roomIds.find((id) => acNow(id) && rooms[id].idle[now] >= idleLimit);
  const stopAc = (id: RoomId) => {
    setOff((o) => ({ ...o, [id]: now }));
    setStopping(id);
  };
  useEffect(() => {
    noticeRef.current = notice;
  }, [notice]);

  return (
    <Stage lang={lang} caption={t.caption} script={script} reset={reset}>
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
              <div className={cx(styles.view, hidden && styles.viewHidden)}>
                <Image src={photo} alt={t.alt} className={styles.photo} sizes="(max-width: 700px) 90vw, 480px" />
                {phase === "scan" ? (
                  <span key={run} className={styles.scan} aria-hidden="true">
                    <i />
                  </span>
                ) : null}
                {detections.slice(0, boxes).map(({ box: [x, y, w, h], score, side }, i) => (
                  <span
                    key={`${run}-${i}`}
                    className={cx(styles.box, score < threshold ? styles.boxOut : score < 0.8 && styles.boxLow)}
                    style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
                    aria-hidden="true"
                  >
                    {score < threshold ? null : <Glyph name="person" stroke={2.2} className={styles.silhouette} />}
                    <span className={cx(styles.tag, side && styles.tagSide)}>
                      <span className={styles.tagWord}>person </span>
                      {score.toFixed(2)}
                    </span>
                  </span>
                ))}
                <span className={styles.feed}>
                  <Line d={icons.camera} />
                  {t.rooms.a}
                  <span className={styles.muted}>{t.camera}</span>
                </span>
                <span className={styles.badge} aria-hidden={!hidden}>
                  <Line d={icons.eyeOff} />
                  {t.countOnly}
                </span>
                <button type="button" className={styles.detect} onClick={detect} disabled={busy} data-demo="detect">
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
                  <span className={styles.big} ref={count}>
                    <b key={counted ? shown : "none"} className={styles.pop}>
                      {counted ? shown : "—"}
                    </b>
                    {t.unit}
                  </span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hidden}
                  className={cx(styles.switch, hidden && styles.switchOn)}
                  onClick={() => setHidden((v) => !v)}
                  data-demo="private"
                >
                  <span>{t.keepCount}</span>
                  <span className={styles.track} aria-hidden="true" />
                </button>
              </div>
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
                  const ac = acNow(id);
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
                        <Fan state={ac ? "on" : stopping === id ? "stop" : "off"} />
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
                        <span className="visually-hidden">{t.acState(ac)}</span>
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
                {notice && acNow(notice) ? (
                  <span className={styles.notice} role="status">
                    <span className={styles.noticeText}>
                      <span className={styles.noticeDot} aria-hidden="true" />
                      {t.empty(t.rooms[notice])}
                    </span>
                    <button
                      type="button"
                      className={styles.noticeButton}
                      onClick={() => stopAc(notice)}
                      data-demo="ac-off"
                    >
                      <Fan state="off" />
                      {t.stopAc}
                    </button>
                  </span>
                ) : null}
              </div>

              <div className={styles.detail}>
                <span className={styles.detailHead}>
                  <b>{t.rooms[sel]}</b>
                  <span className={cx(styles.status, value(sel) > 0 ? styles.statusBusy : styles.statusFree)}>
                    {value(sel) > 0 ? t.inUse : t.free}
                  </span>
                  <span className={cx(styles.acChip, acNow(sel) && styles.acChipOn)}>
                    <Fan state={acNow(sel) ? "on" : stopping === sel ? "stop" : "off"} />
                    {t.ac} {acNow(sel) ? t.on : t.off}
                  </span>
                </span>
                <Trend
                  key={sel}
                  id={sel}
                  now={now}
                  detected={detected}
                  ac={rooms[sel].ac}
                  label={t.trend(t.rooms[sel])}
                  t={t}
                />
              </div>
            </section>
          </div>

          {fly ? (
            <span
              key={fly.id}
              className={styles.packet}
              style={
                {
                  "--x0": `${fly.x0}px`,
                  "--y0": `${fly.y0}px`,
                  "--x1": `${fly.x1}px`,
                  "--y1": `${fly.y1}px`,
                } as CSSProperties
              }
              aria-hidden="true"
            >
              <Glyph name="person" stroke={2.4} />
              {headcount}
            </span>
          ) : null}
        </div>
      </Browser>
    </Stage>
  );
}
