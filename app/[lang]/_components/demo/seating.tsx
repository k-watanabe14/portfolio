"use client";

import { useCallback, useEffect, useReducer, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Stage, useClock, type Script } from "./stage";
import styles from "./seating.module.css";

const text = byLanguage(
  {
    caption: "画面はイメージです",
    address: "席の管理",
    floor: "店内の席",
    floorLabel: "店内の席の図",
    free: "空席",
    count: (n: number, all: number) => `${n}／${all}`,
    policy: "配席の方針",
    comfort: "快適さ",
    efficiency: "効率",
    left: (m: number) => `${m}分`,
    open: "空席",
    next: (p: number) => `次 ${p}名`,
    party: (p: number) => `${p}名様`,
    entrance: "入口",
    route: (p: number, t: number) => `${p}名様 → ${t}番`,
    waitChip: (m: number) => `約${m}分`,
    seated: "案内",
    kiosk: "受付",
    welcome: "いらっしゃいませ",
    howMany: "人数を選んでください",
    unit: "名",
    key: (n: number) => `${n}名`,
    searching: "席を探しています",
    yourTable: "ご案内する席",
    tableNo: (t: number) => `${t}番`,
    full: "ただいま満席です",
    about: (m: number) => `約${m}分`,
    waitNote: (t: number) => `${t}番の席が空き次第ご案内します`,
    thanks: "お待たせしました",
    api: "予測・配席",
  },
  {
    en: {
      caption: "Screens are illustrative",
      address: "Seating",
      floor: "Floor",
      floorLabel: "Floor plan of the tables",
      free: "Free",
      count: (n: number, all: number) => `${n} / ${all}`,
      policy: "Seating policy",
      comfort: "Comfort",
      efficiency: "Efficiency",
      left: (m: number) => `${m}m`,
      open: "Free",
      next: (p: number) => `Next: ${p}`,
      party: (p: number) => `Party of ${p}`,
      entrance: "Entrance",
      route: (p: number, t: number) => `Party of ${p} → table ${t}`,
      waitChip: (m: number) => `~${m} min`,
      seated: "Seated",
      kiosk: "Reception",
      welcome: "Welcome",
      howMany: "How many guests?",
      unit: "",
      key: (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`,
      searching: "Finding a table",
      yourTable: "Your table",
      tableNo: (t: number) => `${t}`,
      full: "All tables are taken",
      about: (m: number) => `~${m} min`,
      waitNote: (t: number) => `We'll seat you at table\u00a0${t} as soon as it frees up`,
      thanks: "Thanks for waiting",
      api: "Predict & seat",
    },
  },
);

type Seats = 2 | 4 | 6;
type Table = { id: number; seats: Seats; wide: [number, number]; tall: [number, number] };

const tables: Table[] = [
  { id: 1, seats: 2, wide: [9.2, 25], tall: [10.5, 17] },
  { id: 2, seats: 2, wide: [24, 25], tall: [32.8, 17] },
  { id: 3, seats: 4, wide: [41.4, 25], tall: [58.2, 17] },
  { id: 4, seats: 4, wide: [61.3, 25], tall: [86.5, 17] },
  { id: 5, seats: 6, wide: [84.7, 25], tall: [17.5, 50] },
  { id: 6, seats: 4, wide: [11.8, 75], tall: [58.2, 50] },
  { id: 7, seats: 4, wide: [31.8, 75], tall: [86.5, 50] },
  { id: 8, seats: 2, wide: [49.1, 75], tall: [10.5, 83] },
  { id: 9, seats: 2, wide: [63.9, 75], tall: [32.8, 83] },
  { id: 10, seats: 6, wide: [84.7, 75], tall: [62.2, 83] },
];

const dims: Record<Seats, [number, number, number]> = {
  2: [11, 11, 5.5],
  4: [17, 10.5, 2.2],
  6: [25, 10.5, 2.2],
};
const wideScale = 0.86;
const wideHeight = 45;
const tallHeight = 66;

type Screen = "home" | "search" | "seat" | "wait" | "called";
type Mode = "comfort" | "efficiency";
type Visit = { id: number; table: number; party: number; start: number; due: number; end: number; seed?: true };
type Hold = { id: number; table: number; party: number; wait: number };
type Entry = { id: number; minute: number; party: number; table: number; kind: Mode | "wait" | "called"; wait: number };
type Kiosk = { id: number; screen: Screen; party: number; table: number; fast: boolean; wait: number };
type State = { minute: number; seq: number; req: number; visits: Visit[]; holds: Hold[]; log: Entry[]; kiosk: Kiosk };
type Action =
  | { type: "tick"; by?: number }
  | { type: "request"; party: number; fast: boolean }
  | { type: "decide"; id: number }
  | { type: "home"; id: number }
  | { type: "call"; id: number }
  | { type: "reset" };

const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const history = (() => {
  const r = random(41);
  const mix = [1, 2, 2, 2, 2, 3, 3, 4, 4, 4, 5, 6];
  return Array.from({ length: 180 }, () => {
    const party = mix[Math.floor(r() * mix.length)];
    return { party, stay: Math.round(24 + 6.2 * party + (r() + r() + r() - 1.5) * 9) };
  });
})();

const model = (() => {
  const n = history.length;
  const mx = history.reduce((sum, v) => sum + v.party, 0) / n;
  const my = history.reduce((sum, v) => sum + v.stay, 0) / n;
  const slope =
    history.reduce((sum, v) => sum + (v.party - mx) * (v.stay - my), 0) /
    history.reduce((sum, v) => sum + (v.party - mx) ** 2, 0);
  return { base: my - slope * mx, slope };
})();

const predict = (party: number) => Math.round(model.base + model.slope * party);
const drift = (id: number) => ((id * 37) % 6) - 3;

const visit = (id: number, table: number, party: number, start: number, seed?: true): Visit => {
  const due = start + predict(party);
  return { id, table, party, start, due, end: seed ? due : due + drift(id), ...(seed ? { seed } : {}) };
};

const initial: State = {
  minute: 0,
  seq: 100,
  req: 0,
  visits: [visit(1, 1, 2, -6, true), visit(2, 5, 5, -13, true), visit(3, 6, 3, -34, true), visit(4, 7, 4, -25, true)],
  holds: [],
  log: [
    { id: 5, minute: -6, party: 2, table: 1, kind: "efficiency", wait: 0 },
    { id: 6, minute: -13, party: 5, table: 5, kind: "comfort", wait: 0 },
    { id: 7, minute: -25, party: 4, table: 7, kind: "efficiency", wait: 0 },
  ],
  kiosk: { id: 0, screen: "home", party: 0, table: 0, fast: false, wait: 0 },
};

const activeAt = (s: State, table: number) =>
  s.visits.find((v) => v.table === table && v.start <= s.minute && s.minute < v.end);
const freeTables = (s: State) => tables.filter((tb) => !activeAt(s, tb.id) && !s.holds.some((h) => h.table === tb.id));
const modeOf = (free: number): Mode => (free / tables.length > 0.4 ? "comfort" : "efficiency");

function choose(party: number, free: Table[], mode: Mode) {
  const fits = free.filter((tb) => tb.seats >= party).sort((a, b) => a.seats - b.seats || a.id - b.id);
  if (mode === "comfort") return fits.find((tb) => tb.seats >= party + 2) ?? fits[0];
  return fits[0];
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "tick":
      return { ...s, minute: s.minute + (a.by ?? 1) };
    case "request": {
      if (s.kiosk.screen !== "home") return s;
      const id = s.seq + 1;
      return {
        ...s,
        seq: id,
        req: s.req + 1,
        kiosk: { id, screen: "search", party: a.party, table: 0, fast: a.fast, wait: 0 },
      };
    }
    case "decide": {
      const k = s.kiosk;
      if (k.id !== a.id || k.screen !== "search") return s;
      const free = freeTables(s);
      const mode = modeOf(free.length);
      const pick = choose(k.party, free, mode);
      const id = s.seq + 1;
      if (pick) {
        return {
          ...s,
          seq: id,
          visits: [...s.visits, visit(id, pick.id, k.party, s.minute)],
          log: [{ id, minute: s.minute, party: k.party, table: pick.id, kind: mode, wait: 0 }, ...s.log].slice(0, 6),
          kiosk: { ...k, screen: "seat", table: pick.id },
        };
      }
      const soon = tables
        .filter((tb) => tb.seats >= k.party && !s.holds.some((h) => h.table === tb.id))
        .map((tb) => ({ tb, due: activeAt(s, tb.id)?.due ?? Infinity }))
        .sort((x, y) => x.due - y.due || x.tb.id - y.tb.id)[0];
      if (!soon || soon.due === Infinity) return { ...s, kiosk: { ...k, screen: "home" } };
      const wait = Math.max(1, soon.due - s.minute);
      return {
        ...s,
        seq: id,
        holds: [...s.holds, { id, table: soon.tb.id, party: k.party, wait }],
        log: [{ id, minute: s.minute, party: k.party, table: soon.tb.id, kind: "wait" as const, wait }, ...s.log].slice(
          0,
          6,
        ),
        kiosk: { ...k, screen: "wait", table: soon.tb.id, wait },
      };
    }
    case "home":
      return s.kiosk.id === a.id && s.kiosk.screen !== "home" ? { ...s, kiosk: { ...s.kiosk, screen: "home" } } : s;
    case "call": {
      const h = s.holds.find((x) => x.id === a.id);
      if (!h || activeAt(s, h.table)) return s;
      const id = s.seq + 1;
      const kiosk: Kiosk =
        s.kiosk.screen === "wait" && s.kiosk.table === h.table ? { ...s.kiosk, id, screen: "called" } : s.kiosk;
      return {
        ...s,
        seq: id,
        holds: s.holds.filter((x) => x !== h),
        visits: [...s.visits, visit(id, h.table, h.party, s.minute)],
        log: [
          { id, minute: s.minute, party: h.party, table: h.table, kind: "called" as const, wait: 0 },
          ...s.log,
        ].slice(0, 6),
        kiosk,
      };
    }
    case "reset":
      return initial;
  }
}

const clockOf = (minute: number) => {
  const m = 18 * 60 + 30 + minute;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};

const tick = 700;

function MiniMap({ target, label }: { target: number; label: string }) {
  return (
    <span className={styles.mini} role="img" aria-label={label}>
      {tables.map((tb) => {
        const [w, h] = dims[tb.seats];
        return (
          <i
            key={tb.id}
            className={cx(styles.miniTable, tb.seats === 2 && styles.miniRound, tb.id === target && styles.miniOn)}
            style={
              {
                "--x": `${tb.wide[0]}%`,
                "--y": `${tb.wide[1]}%`,
                "--w": `${w * wideScale}%`,
                "--h": `${((h * wideScale) / wideHeight) * 100}%`,
                "--xt": `${tb.tall[0]}%`,
                "--yt": `${tb.tall[1]}%`,
                "--wt": `${w}%`,
                "--ht": `${(h / tallHeight) * 100}%`,
              } as CSSProperties
            }
          />
        );
      })}
      <i className={styles.miniDoor} />
    </span>
  );
}

export function SeatingDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const [state, dispatch] = useReducer(reducer, initial);
  const { kiosk, minute } = state;
  const timer = useClock();

  useEffect(() => {
    let id: number | undefined;
    if (kiosk.screen === "search") {
      id = timer.later(kiosk.fast ? 520 : 950, () => dispatch({ type: "decide", id: kiosk.id }));
    } else if (kiosk.screen === "seat" || kiosk.screen === "called") {
      id = timer.later(kiosk.fast ? 1250 : 2300, () => dispatch({ type: "home", id: kiosk.id }));
    }
    return () => timer.cancel(id);
  }, [kiosk, timer]);

  const pending = state.holds[0];
  const until = pending ? (activeAt(state, pending.table)?.end ?? minute) - minute : 0;
  useEffect(() => {
    if (!pending) return;
    const id = timer.later(until > 0 ? 650 : 750, () =>
      dispatch(until > 0 ? { type: "tick", by: Math.max(1, Math.ceil(until / 3)) } : { type: "call", id: pending.id }),
    );
    return () => timer.cancel(id);
  }, [pending, until, timer]);

  const reset = useCallback(() => dispatch({ type: "reset" }), []);

  const script = useCallback(async (s: Script) => {
    const pass = async (ms: number) => {
      for (let n = tick; n <= ms; n += tick) {
        await s.wait(tick);
        dispatch({ type: "tick" });
      }
    };
    await pass(1400);
    await s.tap("party-2");
    await pass(3500);
    s.leave();
    dispatch({ type: "request", party: 4, fast: true });
    await pass(2100);
    dispatch({ type: "request", party: 3, fast: true });
    await pass(2100);
    await s.tap("party-2");
    await pass(3500);
    s.leave();
    dispatch({ type: "request", party: 4, fast: true });
    await pass(2100);
    await s.tap("party-4");
    await s.wait(4600);
  }, []);

  const free = freeTables(state);
  const mode = modeOf(free.length);
  const clock = clockOf(minute);
  const busy = kiosk.screen === "search";
  const answered = kiosk.screen === "seat" || kiosk.screen === "wait" || kiosk.screen === "called";
  const waitVisit = kiosk.screen === "wait" ? activeAt(state, kiosk.table) : undefined;
  const waitLeft = waitVisit ? Math.max(0, waitVisit.due - minute) : 0;
  const chip: Record<Entry["kind"], string> = {
    comfort: styles.chipComfort,
    efficiency: styles.chipEfficiency,
    wait: styles.chipWait,
    called: styles.chipCalled,
  };
  const chipText = (e: Entry) =>
    e.kind === "comfort"
      ? t.comfort
      : e.kind === "efficiency"
        ? t.efficiency
        : e.kind === "wait"
          ? t.waitChip(e.wait)
          : t.seated;

  return (
    <Stage lang={lang} caption={t.caption} clock={timer} pointer="touch" script={script} reset={reset}>
      <div className={styles.scene}>
        <div className={styles.kioskSide}>
          <div className={styles.kiosk}>
            <div className={styles.glass}>
              <div className={styles.kTop}>
                <span>{t.kiosk}</span>
                <span className={styles.kClock}>{clock}</span>
              </div>
              <div className={styles.kBody}>
                <div
                  className={cx(styles.home, kiosk.screen !== "home" && styles.homeAway)}
                  inert={kiosk.screen !== "home"}
                >
                  <p className={styles.welcome}>{t.welcome}</p>
                  <p className={styles.howMany}>{t.howMany}</p>
                  <div className={styles.pad}>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={cx(styles.key, kiosk.screen !== "home" && kiosk.party === n && styles.keyOn)}
                        onClick={() => dispatch({ type: "request", party: n, fast: false })}
                        aria-label={t.key(n)}
                        data-demo={`party-${n}`}
                      >
                        {n}
                        {t.unit ? <small>{t.unit}</small> : null}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={cx(styles.sheet, styles.searchSheet, busy && styles.sheetOn)} aria-hidden={!busy}>
                  <span className={styles.spinner} />
                  <p className={styles.sheetText}>{t.searching}</p>
                  <span className={styles.partyChip}>{t.party(kiosk.party || 1)}</span>
                </div>
                <div
                  className={cx(styles.sheet, styles.seatSheet, kiosk.screen === "seat" && styles.sheetOn)}
                  aria-hidden={kiosk.screen !== "seat"}
                >
                  <p className={styles.sheetLabel}>{t.yourTable}</p>
                  <p className={styles.bigNo}>{t.tableNo(kiosk.table)}</p>
                  <span className={styles.partyChip}>{t.party(kiosk.party || 1)}</span>
                  <MiniMap target={kiosk.table} label={t.floorLabel} />
                  {kiosk.screen === "seat" ? (
                    <span
                      key={kiosk.id}
                      className={styles.drain}
                      style={{ "--life": `${kiosk.fast ? 1250 : 2300}ms` } as CSSProperties}
                    />
                  ) : null}
                </div>
                <div
                  className={cx(styles.sheet, styles.waitSheet, kiosk.screen === "wait" && styles.sheetOn)}
                  aria-hidden={kiosk.screen !== "wait"}
                >
                  <p className={styles.sheetTitle}>{t.full}</p>
                  <span className={styles.waitRing}>
                    <svg viewBox="0 0 40 40" aria-hidden="true">
                      <circle cx="20" cy="20" r="17" className={styles.waitTrack} />
                      <circle
                        cx="20"
                        cy="20"
                        r="17"
                        pathLength={100}
                        className={styles.waitArc}
                        style={{ strokeDashoffset: 100 - (kiosk.wait ? (waitLeft / kiosk.wait) * 100 : 0) }}
                      />
                    </svg>
                    <b>{t.about(Math.max(1, waitLeft))}</b>
                  </span>
                  <p className={styles.sheetNote}>{t.waitNote(kiosk.table)}</p>
                  <span className={styles.partyChip}>{t.party(kiosk.party || 1)}</span>
                </div>
                <div
                  className={cx(styles.sheet, styles.calledSheet, kiosk.screen === "called" && styles.sheetOn)}
                  aria-hidden={kiosk.screen !== "called"}
                >
                  <p className={styles.sheetLabel}>{t.thanks}</p>
                  <p className={styles.bigNo}>{t.tableNo(kiosk.table)}</p>
                  <span className={styles.partyChip}>{t.party(kiosk.party || 1)}</span>
                  <MiniMap target={kiosk.table} label={t.floorLabel} />
                </div>
              </div>
            </div>
          </div>
          <span className={styles.stand} aria-hidden="true" />
          <span className={styles.base} aria-hidden="true" />
        </div>

        <div className={styles.link} aria-hidden="true">
          <span className={styles.wire} />
          <span className={cx(styles.api, busy && styles.apiBusy)}>
            <b>API</b>
            <small>{t.api}</small>
          </span>
          {state.req ? <i key={`q${state.req}`} className={cx(styles.packet, styles.packetIn)} /> : null}
          {answered && kiosk.screen !== "called" ? (
            <i key={`o${kiosk.id}`} className={cx(styles.packet, styles.packetOut)} />
          ) : null}
          {answered ? <i key={`b${kiosk.id}`} className={cx(styles.packet, styles.packetBack)} /> : null}
        </div>

        <Browser address={t.address} className={styles.browser}>
          <div className={styles.floor}>
            <div className={styles.bar}>
              <span className={styles.title}>
                {t.floor}
                <span className={styles.clock}>{clock}</span>
              </span>
              <span className={styles.meter}>
                <span className={styles.meterLabel}>{t.free}</span>
                <span className={styles.cells} aria-hidden="true">
                  {tables.map((tb, i) => (
                    <i key={tb.id} className={cx(styles.cell, i < free.length && styles.cellOn)} />
                  ))}
                </span>
                <b className={styles.meterNum}>{t.count(free.length, tables.length)}</b>
              </span>
              <span className={styles.policy} role="group" aria-label={t.policy}>
                <span className={cx(styles.thumb, mode === "efficiency" && styles.thumbRight)} aria-hidden="true" />
                <span className={cx(styles.opt, mode === "comfort" && styles.optOn)}>{t.comfort}</span>
                <span className={cx(styles.opt, mode === "efficiency" && styles.optOn)}>{t.efficiency}</span>
              </span>
            </div>
            <div className={styles.planBox}>
              <div className={styles.plan} role="img" aria-label={t.floorLabel}>
                {tables.map((tb) => {
                  const v = activeAt(state, tb.id);
                  const hold = state.holds.find((h) => h.table === tb.id);
                  const left = v ? Math.max(1, v.due - minute) : 0;
                  const frac = v ? Math.min(1, left / (v.due - v.start)) : 0;
                  const soon = Boolean(v) && left <= 5;
                  const [w, h, r] = dims[tb.seats];
                  return (
                    <div
                      key={tb.id}
                      className={cx(
                        styles.table,
                        tb.seats === 2 && styles.round,
                        tb.wide[1] < 50 && styles.topWide,
                        tb.tall[1] < 30 && styles.topTall,
                        v ? (soon ? styles.soon : styles.busy) : styles.open,
                        hold && styles.held,
                      )}
                      style={
                        {
                          "--x": `${tb.wide[0]}%`,
                          "--y": `${tb.wide[1]}%`,
                          "--xt": `${tb.tall[0]}%`,
                          "--yt": `${tb.tall[1]}%`,
                          "--tw": w,
                          "--th": h,
                        } as CSSProperties
                      }
                    >
                      {Array.from({ length: tb.seats }, (_, k) => (
                        <i
                          key={k}
                          className={cx(
                            styles.chair,
                            k % 2 ? styles.chairB : styles.chairT,
                            v && k < v.party && styles.chairOn,
                          )}
                          style={{ "--slot": Math.floor(k / 2), "--n": tb.seats / 2, "--i": k } as CSSProperties}
                        />
                      ))}
                      <span className={styles.surface}>
                        <svg className={styles.timer} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
                          <rect x="0" y="0" width={w} height={h} rx={r} className={styles.timerTrack} />
                          <rect
                            x="0"
                            y="0"
                            width={w}
                            height={h}
                            rx={r}
                            pathLength={100}
                            className={styles.timerArc}
                            style={{ strokeDashoffset: 100 - frac * 100 }}
                          />
                        </svg>
                        <b className={styles.no}>{tb.id}</b>
                        <small className={styles.state}>{v ? t.left(left) : t.open}</small>
                        {v && !v.seed ? <span key={v.id} className={styles.halo} /> : null}
                      </span>
                      {v && !v.seed ? (
                        <span key={`p${v.id}`} className={styles.pill}>
                          {t.party(v.party)}
                        </span>
                      ) : null}
                      {hold ? <span className={cx(styles.pill, styles.holdPill)}>{t.next(hold.party)}</span> : null}
                    </div>
                  );
                })}
                <span className={styles.door}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 19V6M7 11l5-5 5 5" />
                  </svg>
                  {t.entrance}
                </span>
              </div>
            </div>
            <ol className={styles.log}>
              {state.log.slice(0, 3).map((e) => (
                <li key={e.id} className={styles.entry}>
                  <time className={styles.entryTime}>{clockOf(e.minute)}</time>
                  <span className={styles.entryText}>{t.route(e.party, e.table)}</span>
                  <span className={cx(styles.chip, chip[e.kind])}>{chipText(e)}</span>
                </li>
              ))}
            </ol>
          </div>
        </Browser>
      </div>
    </Stage>
  );
}
