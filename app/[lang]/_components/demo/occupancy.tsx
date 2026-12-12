"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import trackData from "./occupancy-tracks.json";
import { Stage, useClock, useStill, type Script } from "./stage";
import styles from "./occupancy.module.css";
import { random } from "./random";

const text = byLanguage(
  {
    caption: "映像と画面はイメージです",
    address: "在室状況",
    office: "オフィス",
    floor: "フロアマップ",
    pick: "フロアマップで部屋を選ぶと、カメラの映像が出ます",
    pickDetail: "部屋を選ぶと、在室人数と空調の推移が出ます",
    camera: (n: number) => `カメラ${n}`,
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
    rooms: { a: "執務室A", b: "執務室B", m1: "会議室1", m2: "会議室2", m3: "会議室3" },
    alts: {
      a: "カメラの映像のイメージ。執務室の席で働く人たちを、人として検出し、枠で追う",
      b: "カメラの映像のイメージ。高い位置から見た執務室で、机に向かう人たちを、人として検出し、枠で追う",
      m1: "カメラの映像のイメージ。空いていた会議室に人が1人入ってきて、席に着く",
      m2: "カメラの映像のイメージ。真上から見た会議室で、2人が話を終えて部屋を出ていく",
      m3: "カメラの映像のイメージ。真上から見た会議室で、3人が資料を広げて話している",
    },
  },
  {
    en: {
      caption: "Illustrative video and screens",
      address: "Occupancy",
      office: "Office",
      floor: "Floor map",
      pick: "Choose a room on the floor map to see its camera",
      pickDetail: "Choose a room to see its occupancy and AC over time",
      camera: (n: number) => `Camera ${n}`,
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
      rooms: { a: "Work area A", b: "Work area B", m1: "Room 1", m2: "Room 2", m3: "Room 3" },
      alts: {
        a: "Illustrative camera view of an office, with the people at their desks detected and tracked as people",
        b: "Illustrative camera view of a work area from above, with the people at their desks detected and tracked as people",
        m1: "Illustrative camera view of an empty meeting room, where one person comes in and sits down",
        m2: "Illustrative camera view of a meeting room from above, where two people finish talking and leave",
        m3: "Illustrative camera view of a meeting room from above, where three people talk over papers",
      },
    },
  },
);

type RoomId = "a" | "b" | "m1" | "m2" | "m3";
const roomIds: RoomId[] = ["a", "m1", "m2", "b", "m3"];
const cameraNo: Record<RoomId, number> = { a: 1, b: 2, m1: 3, m2: 4, m3: 5 };

type Box = [number, number, number, number, number, number, number];
type Track = { fps: number; frames: Box[][] };
type Live = { id: number; x: number; y: number; w: number; h: number; c: number; on: boolean };
const tracks = trackData as Record<RoomId, Track>;
const span = (id: RoomId) => (tracks[id].frames.length - 1) / tracks[id].fps;

function boxesAt(id: RoomId, time: number): Live[] {
  const { fps, frames } = tracks[id];
  const f = Math.min(Math.max(0, time) * fps, frames.length - 1);
  const i = Math.floor(f);
  const k = f - i;
  const next = new Map(frames[Math.min(i + 1, frames.length - 1)].map((b) => [b[0], b]));
  return frames[i].map(([id, x, y, w, h, c, on]) => {
    const b = next.get(id);
    const mix = (a: number, z: number) => (b ? a + (z - a) * k : a);
    return b
      ? { id, x: mix(x, b[1]), y: mix(y, b[2]), w: mix(w, b[3]), h: mix(h, b[4]), c, on: on === 1 }
      : { id, x, y, w, h, c, on: on === 1 };
  });
}
const counts = Object.fromEntries(
  roomIds.map((id) => [id, tracks[id].frames.map((f) => f.filter((b) => b[6] === 1).length)]),
) as Record<RoomId, number[]>;

const minute = 1000;
const enter = 9000;
const leave = 17000;
type Part = { at: number; from: number; to: number; loop?: boolean };
const programs: Record<RoomId, Part[]> = {
  a: [{ at: 0, from: 0, to: span("a"), loop: true }],
  b: [{ at: 0, from: 0, to: span("b"), loop: true }],
  m3: [{ at: 0, from: 0, to: span("m3"), loop: true }],
  m1: [
    { at: 0, from: 0.4, to: 0.4 },
    { at: enter, from: 0.4, to: 7 },
    { at: enter + 6600, from: 7, to: span("m1"), loop: true },
  ],
  m2: [
    { at: 0, from: 0.3, to: 4.3, loop: true },
    { at: leave, from: 4.3, to: 10.3 },
    { at: leave + 6000, from: 10.3, to: 10.3 },
  ],
};

function partAt(id: RoomId, t: number) {
  let part = programs[id][0];
  for (const p of programs[id]) if (p.at <= t) part = p;
  return part;
}
function clipAt(id: RoomId, t: number) {
  const p = partAt(id, t);
  const s = Math.max(0, t - p.at) / 1000;
  if (p.to <= p.from) return p.from;
  return p.loop ? p.from + (s % (p.to - p.from)) : Math.min(p.from + s, p.to);
}
const moving = (id: RoomId, t: number) => {
  const p = partAt(id, t);
  return p.to > p.from && (p.loop || t - p.at < (p.to - p.from) * 1000);
};
const countAt = (id: RoomId, t: number) => {
  const c = counts[id];
  return c[Math.min(Math.round(clipAt(id, t) * tracks[id].fps), c.length - 1)];
};

const past = 30;
const history = ((): Record<RoomId, number[]> => {
  const r = random(23);
  const walk = (end: number, lo: number, hi: number) => {
    const v = [end];
    for (let i = 1; i < past; i++) {
      const x = r();
      const last = v[0];
      v.unshift(x < 0.18 && last > lo ? last - 1 : x > 0.82 && last < hi ? last + 1 : last);
    }
    return v;
  };
  const steps = (...runs: [number, number][]) => runs.flatMap(([n, v]) => Array<number>(n).fill(v));
  return {
    a: walk(countAt("a", 0), 4, 7),
    b: walk(countAt("b", 0), 5, 9),
    m1: steps([9, 3], [3, 2], [18, 0]),
    m2: steps([7, 0], [1, 1], [22, countAt("m2", 0)]),
    m3: steps([14, 0], [1, 2], [15, countAt("m3", 0)]),
  };
})();
const valueAt = (id: RoomId, m: number, t: number, now: number) => {
  if (m === now) return countAt(id, t);
  return m < 0 ? history[id][past + m] : countAt(id, m * minute);
};

type Seat = [number, number];
const meeting = {
  view: "11 0 38 34",
  tables: [[14, 11, 32, 12]] as [number, number, number, number][],
  seats: [
    [20, 5],
    [30, 5],
    [40, 5],
    [20, 29],
    [30, 29],
    [40, 29],
  ] as Seat[],
};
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
    view: "0 0 120 34",
    tables: [[8, 13, 104, 8]],
    seats: [
      [16, 5],
      [36, 5],
      [56, 5],
      [76, 5],
      [96, 5],
      [16, 29],
      [36, 29],
      [56, 29],
      [76, 29],
      [96, 29],
    ],
  },
  m1: meeting,
  m2: meeting,
  m3: meeting,
};
const seatOrder: Record<RoomId, number[]> = {
  a: [1, 7, 3, 5, 9, 0, 8, 2, 6, 4],
  b: [5, 1, 7, 3, 9, 0, 6, 2, 8, 4],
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

const clockLabel = (m: number) => {
  const total = 10 * 60 + 40 + m;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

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

type Snap = { t: number; m: number; counts: Record<RoomId, number> };
const snapAt = (t: number): Snap => ({
  t,
  m: Math.floor(t / minute),
  counts: Object.fromEntries(roomIds.map((id) => [id, countAt(id, t)])) as Record<RoomId, number>,
});

function Trend({ id, snap, label, t }: { id: RoomId; snap: Snap; label: string; t: (typeof text)["ja"] }) {
  const from = snap.m - past;
  const values = Array.from({ length: past + 1 }, (_, i) => valueAt(id, from + i, snap.t, snap.m));
  const top = furniture[id].seats.length + 1;
  const y = (v: number) => 10 - (v / top) * 10;
  let line = `M0 ${y(values[0])}`;
  values.forEach((v, i) => {
    if (i) line += `H${i}V${y(v)}`;
  });
  const area = `${line}V10H0Z`;
  const runs: { from: number; to: number; level: Level }[] = [];
  for (let i = 0; i < past; i++) {
    const level = levelOf(id, values[i]);
    const last = runs.at(-1);
    if (last && last.level === level) last.to = i + 1;
    else runs.push({ from: i, to: i + 1, level });
  }
  return (
    <div className={styles.trend} role="img" aria-label={label}>
      <div className={styles.plot}>
        <svg viewBox={`0 0 ${past} 10`} preserveAspectRatio="none" className={styles.plotSvg} aria-hidden="true">
          <path d={area} className={styles.area} />
          <path d={line} className={styles.step} vectorEffect="non-scaling-stroke" />
        </svg>
        <span className={styles.nowLine} aria-hidden="true" />
        <span className={styles.nowDot} style={{ top: `${y(values[past]) * 10}%` }} aria-hidden="true" />
      </div>
      <svg viewBox={`0 0 ${past} 1`} preserveAspectRatio="none" className={styles.band} aria-hidden="true">
        {runs.map((r) => (
          <rect key={r.from} x={r.from} y="0" width={r.to - r.from} height="1" className={bandClass[r.level]} />
        ))}
      </svg>
      <span className={styles.axis} aria-hidden="true">
        <span>{clockLabel(from)}</span>
        <span className={styles.axisMid}>{clockLabel(from + past / 2)}</span>
        <span className={styles.axisNow}>{t.now}</span>
      </span>
    </div>
  );
}

function Camera({ id, t, timeAt }: { id: RoomId; t: (typeof text)["ja"]; timeAt: () => number }) {
  const video = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState<Live[] | null>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let frame = 0;
    let last = -1;
    let moved = -Infinity;
    let shown = -1;
    const tick = (ms: number) => {
      const now = timeAt();
      if (now !== last) {
        last = now;
        moved = ms;
      }
      const target = clipAt(id, now);
      if (el.readyState >= 1) {
        if (ms - moved < 150 && moving(id, now)) {
          if (Math.abs(el.currentTime - target) > 0.25 && !el.seeking) el.currentTime = target;
          if (el.paused) el.play().catch(() => {});
        } else {
          if (!el.paused) el.pause();
          if (Math.abs(el.currentTime - target) > 0.03 && !el.seeking) el.currentTime = target;
        }
      }
      if (el.readyState >= 2 && !el.seeking && Math.abs(el.currentTime - target) < 0.3 && el.currentTime !== shown) {
        shown = el.currentTime;
        setLive(boxesAt(id, shown));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      el.pause();
    };
  }, [id, timeAt]);

  return (
    <>
      <video
        ref={video}
        src={`/videos/cases/occupancy/${id}.mp4`}
        poster={`/videos/cases/occupancy/${id}.jpg`}
        className={styles.video}
        muted
        playsInline
        preload="auto"
        aria-label={t.alts[id]}
      />
      {live?.map((b) => (
        <span
          key={b.id}
          className={cx(styles.box, !b.on ? styles.boxOut : b.c < 0.8 && styles.boxLow)}
          style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
          aria-hidden="true"
        >
          {b.on ? (
            <span className={styles.tag}>
              <span className={styles.tagWord}>person </span>
              {b.c.toFixed(2)}
            </span>
          ) : null}
        </span>
      ))}
      <span className={styles.feed}>
        <Line d={icons.camera} />
        {t.rooms[id]}
        <span className={styles.muted}>{t.camera(cameraNo[id])}</span>
      </span>
    </>
  );
}

export function OccupancyDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const clock = useClock();
  const still = useStill();
  const base = useRef(0);
  const frozen = useRef<number | null>(null);
  const [sel, setSel] = useState<RoomId | null>(null);
  const [filter, setFilter] = useState<"all" | "free">("all");
  const [snap, setSnap] = useState(() => snapAt(0));

  const timeAt = useCallback(() => {
    const now = clock.now - base.current;
    return still && frozen.current !== null ? Math.min(now, frozen.current) : now;
  }, [clock, still]);

  useEffect(() => {
    let frame = 0;
    let key = "";
    const tick = () => {
      const s = snapAt(timeAt());
      const k = `${s.m}:${roomIds.map((id) => s.counts[id]).join(",")}`;
      if (k !== key) {
        key = k;
        setSnap(s);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [timeAt]);

  const reset = useCallback(() => {
    base.current = clock.now;
    frozen.current = null;
    setSel(null);
    setFilter("all");
  }, [clock]);

  const script = useCallback(
    async (s: Script) => {
      await s.wait(1200);
      await s.tap("room-a");
      await s.wait(5200);
      await s.tap("room-m1");
      await s.wait(6800);
      await s.tap("room-m2");
      await s.wait(7400);
      await s.tap("filter-free");
      await s.wait(3000);
      frozen.current = clock.now - base.current;
    },
    [clock],
  );

  const value = (id: RoomId) => snap.counts[id];
  const freeCount = roomIds.filter((id) => value(id) === 0).length;
  const time = clockLabel(snap.m);
  const selLevel = sel ? levelOf(sel, value(sel)) : 0;

  return (
    <Stage lang={lang} caption={t.caption} clock={clock} script={script} reset={reset}>
      <Browser address={t.address} className={styles.window}>
        <div className={styles.app}>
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
              <div className={styles.view}>
                {sel ? (
                  <Camera key={sel} id={sel} t={t} timeAt={timeAt} />
                ) : (
                  <span className={styles.pick}>
                    <Line d={icons.camera} className={styles.pickIcon} />
                    {t.pick}
                  </span>
                )}
              </div>
              <div className={styles.stats}>
                <span className={styles.stat}>
                  <small>{t.detected}</small>
                  <span className={styles.big}>
                    <b key={sel ? `${sel}-${value(sel)}` : "none"} className={styles.pop}>
                      {sel ? value(sel) : "—"}
                    </b>
                    {t.unit}
                  </span>
                </span>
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
                  const level = levelOf(id, n);
                  const f = furniture[id];
                  const taken = new Set(seatOrder[id].slice(0, n));
                  return (
                    <button
                      key={id}
                      type="button"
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
                        <span className={styles.roomIcons}>
                          <Line d={icons.camera} className={cx(styles.cam, sel === id && styles.camOn)} />
                          <Fan level={level} />
                        </span>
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
                    </button>
                  );
                })}
              </div>

              <div className={styles.detail}>
                {sel ? (
                  <>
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
                    <Trend key={sel} id={sel} snap={snap} label={t.trend(t.rooms[sel])} t={t} />
                  </>
                ) : (
                  <span className={styles.detailEmpty}>{t.pickDetail}</span>
                )}
              </div>
            </section>
          </div>
        </div>
      </Browser>
    </Stage>
  );
}
