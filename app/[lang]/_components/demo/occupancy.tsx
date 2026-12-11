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
    room: (name: string, people: number, ac: boolean) =>
      `${name}、${people ? `${people}人` : "空き"}、空調${ac ? "オン" : "オフ"}`,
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
      room: (name: string, people: number, ac: boolean) =>
        `${name}, ${people ? `${people} people` : "free"}, AC ${ac ? "on" : "off"}`,
      alt: "Illustrative camera view, with the five people in the room detected as people",
      rooms: { a: "Work area A", b: "Work area B", m1: "Room 1", m2: "Room 2", m3: "Room 3" },
    },
  },
);

const people = [
  [9.7, 47.3, 11.9, 20.8, 0.95],
  [28.4, 47.9, 19.6, 42.0, 0.98],
  [54.8, 42.0, 6.0, 19.0, 0.91],
  [70.2, 44.0, 5.4, 14.0, 0.88],
  [74.0, 44.6, 3.6, 6.8, 0.62],
] as const;

type RoomId = "a" | "b" | "m1" | "m2" | "m3";
const roomIds: RoomId[] = ["a", "m1", "m2", "b", "m3"];

const past = 31;
const ticks = 14;
const total = past + ticks;
const startMinute = 10;

const fill = (n: number, v: number) => Array.from({ length: n }, () => v);
const series: Record<RoomId, number[]> = {
  a: [6, 6, 6, 5, 5, 5, 5, 5, 4, 4, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 4, ...fill(ticks, 5)],
  b: [3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, ...fill(ticks, 4)],
  m1: [...fill(4, 0), 2, 2, ...fill(25, 3), 3, 3, 3, 2, 2, 1, ...fill(ticks - 6, 0)],
  m2: [...fill(9, 2), 1, ...fill(21, 0), ...fill(ticks, 0)],
  m3: [...fill(14, 0), 1, 2, ...fill(15, 2), ...fill(ticks, 2)],
};

const valueAt = (id: RoomId, i: number, detected: boolean) => (id === "a" && i === past - 1 && detected ? 5 : series[id][i]);
const acRange: Record<RoomId, [number, number]> = {
  a: [0, Infinity],
  b: [0, Infinity],
  m1: [4, Infinity],
  m2: [0, 12],
  m3: [14, Infinity],
};
type Off = Partial<Record<RoomId, number>>;
const acAt = (id: RoomId, i: number, off: Off) => i >= acRange[id][0] && i < Math.min(acRange[id][1], off[id] ?? Infinity);

type Seat = [number, number];
const furniture: Record<RoomId, { view: string; tables: [number, number, number, number][]; seats: Seat[] }> = {
  a: {
    view: "0 0 100 56",
    tables: [
      [10, 4, 80, 9],
      [10, 43, 80, 9],
    ],
    seats: [
      [18, 20], [34, 20], [50, 20], [66, 20], [82, 20],
      [18, 36], [34, 36], [50, 36], [66, 36], [82, 36],
    ],
  },
  b: {
    view: "0 0 120 30",
    tables: [[8, 3, 104, 9]],
    seats: [[16, 21], [32, 21], [48, 21], [64, 21], [80, 21], [96, 21]],
  },
  m1: { view: "11 0 38 34", tables: [[14, 11, 32, 12]], seats: [[20, 5], [30, 5], [40, 5], [20, 29], [30, 29], [40, 29]] },
  m2: { view: "11 0 38 34", tables: [[14, 11, 32, 12]], seats: [[20, 5], [30, 5], [40, 5], [20, 29], [30, 29], [40, 29]] },
  m3: { view: "11 0 38 34", tables: [[14, 11, 32, 12]], seats: [[20, 5], [30, 5], [40, 5], [20, 29], [30, 29], [40, 29]] },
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
      className={cx(styles.fan, state === "on" ? styles.fanOn : state === "stop" ? styles.fanStop : styles.fanOff, className)}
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
  camera: "M3.5 8.2A1.7 1.7 0 0 1 5.2 6.5h8.6a1.7 1.7 0 0 1 1.7 1.7v7.6a1.7 1.7 0 0 1-1.7 1.7H5.2a1.7 1.7 0 0 1-1.7-1.7zM15.5 10.4l4.2-2.6a.5.5 0 0 1 .8.4v7.6a.5.5 0 0 1-.8.4l-4.2-2.6",
  eyeOff:
    "M3.5 3.5l17 17M10.4 6.1A9 9 0 0 1 12 6c4.8 0 8 4 9 6-.4.8-1.3 2.2-2.7 3.5M6.7 7.6C4.7 8.9 3.4 10.8 3 12c1 2 4.2 6 9 6 1.5 0 2.9-.4 4.1-1M9.9 9.9a3 3 0 0 0 4.2 4.2",
  clock: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 1.8",
  building: "M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h7A1.5 1.5 0 0 1 15 5v15.5M15 9.5h3a1.5 1.5 0 0 1 1.5 1.5v9.5M3.5 20.5h17M8.5 7.5h3M8.5 11h3M8.5 14.5h3",
} as const;

function Trend({
  id,
  now,
  detected,
  off,
  label,
  t,
}: {
  id: RoomId;
  now: number;
  detected: boolean;
  off: Off;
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
    const on = acAt(id, i, off);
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
          <rect key={r.from} x={r.from} y="0" width={r.to - r.from} height="1" className={r.on ? styles.bandOn : styles.bandOff} />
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
  const [notice, setNotice] = useState<RoomId | null>(null);
  const [off, setOff] = useState<Off>({});
  const app = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLElement>(null);
  const roomA = useRef<HTMLButtonElement>(null);
  const timers = useRef<number[]>([]);
  const clockOn = useRef(false);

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

  const tick = useCallback((k: number) => {
    setMinute(k);
    const i = past - 1 + k;
    const empty = roomIds.find((id) => series[id][i - 1] > 0 && series[id][i] === 0);
    if (empty) setNotice(empty);
  }, []);

  const detect = useCallback(() => {
    setRun((n) => n + 1);
    setPhase("scan");
    setBoxes(0);
    const scan = 1300;
    people.forEach((_, i) => later(scan + 120 + i * 230, () => setBoxes(i + 1)));
    later(scan, () => setPhase("boxes"));
    const doneAt = scan + 120 + people.length * 230;
    later(doneAt, () => setPhase("done"));
    later(doneAt + 260, send);
    if (!clockOn.current) {
      clockOn.current = true;
      for (let k = 1; k <= ticks; k++) later(doneAt + 4700 + (k - 1) * 330, () => tick(k));
    }
  }, [later, send, tick]);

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
    setNotice(null);
    setOff({});
  }, [clear]);

  const script = useCallback(async (s: Script) => {
    await s.wait(700);
    await s.tap("detect");
    await s.wait(4200);
    await s.tap("private");
    await s.wait(1200);
    await s.tap("room-m1");
    await s.wait(2400);
    await s.tap("ac-off");
    await s.wait(2400);
    await s.tap("filter-free");
    await s.wait(3000);
  }, []);

  const now = past - 1 + minute;
  const busy = phase === "scan" || phase === "boxes";
  const counted = phase === "boxes" || phase === "done";
  const value = (id: RoomId) => valueAt(id, now, detected);
  const freeCount = roomIds.filter((id) => value(id) === 0).length;
  const time = `${startMinute}:${String(40 + minute).padStart(2, "0")}`;
  const acNow = (id: RoomId) => acAt(id, now, off);
  const stopAc = (id: RoomId) => {
    setOff((o) => ({ ...o, [id]: now }));
    setStopping(id);
    setNotice(null);
  };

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
                {people.slice(0, boxes).map(([x, y, w, h, p], i) => (
                  <span
                    key={`${run}-${i}`}
                    className={cx(styles.box, p < 0.8 && styles.boxLow)}
                    style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
                    aria-hidden="true"
                  >
                    <Glyph name="person" stroke={2.2} className={styles.silhouette} />
                    <span className={cx(styles.tag, p < 0.8 && styles.tagSide)}>
                      <span className={styles.tagWord}>person </span>
                      {p.toFixed(2)}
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
                    <b key={counted ? boxes : "none"} className={styles.pop}>
                      {counted ? boxes : "—"}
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
                  <button type="button" onClick={() => setFilter("all")} aria-pressed={filter === "all"} data-demo="filter-all">
                    {t.all}
                  </button>
                  <button type="button" onClick={() => setFilter("free")} aria-pressed={filter === "free"} data-demo="filter-free">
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
                      aria-label={t.room(t.rooms[id], n, ac)}
                      data-demo={`room-${id}`}
                    >
                      <span className={styles.roomHead}>
                        <span className={styles.roomName}>{t.rooms[id]}</span>
                        <Fan state={ac ? "on" : stopping === id ? "stop" : "off"} />
                      </span>
                      <svg viewBox={f.view} className={styles.furniture} aria-hidden="true">
                        {f.tables.map(([x, y, w, h]) => (
                          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="3" className={styles.table} />
                        ))}
                        {f.seats.map(([x, y], i) => (
                          <circle key={i} cx={x} cy={y} r="3.6" className={cx(styles.seat, taken.has(i) && styles.seatOn)} />
                        ))}
                      </svg>
                      <span className={styles.roomFoot}>
                        {n > 0 ? (
                          <span className={styles.headcount}>
                            <Glyph name="person" stroke={2.4} />
                            <span key={n} className={styles.pop}>
                              {n}
                            </span>
                          </span>
                        ) : (
                          <span className={styles.freePill}>{t.free}</span>
                        )}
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
                    <button type="button" className={styles.noticeButton} onClick={() => stopAc(notice)} data-demo="ac-off">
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
                <Trend key={sel} id={sel} now={now} detected={detected} off={off} label={t.trend(t.rooms[sel])} t={t} />
              </div>
            </section>
          </div>

          {fly ? (
            <span
              key={fly.id}
              className={styles.packet}
              style={{ "--x0": `${fly.x0}px`, "--y0": `${fly.y0}px`, "--x1": `${fly.x1}px`, "--y1": `${fly.y1}px` } as CSSProperties}
              aria-hidden="true"
            >
              <Glyph name="person" stroke={2.4} />5
            </span>
          ) : null}
        </div>
      </Browser>
    </Stage>
  );
}
