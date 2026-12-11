"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import { Stage, type Script } from "./stage";
import styles from "./shift.module.css";

type Who = "A" | "B" | "C" | "D" | "E" | "F";
type Seat = Who | "S";
type Role = "main" | "sub";
type DutyId = "W" | "X" | "Y" | "Z";
type Phase = "idle" | "absent" | "solving" | "plan" | "done";
type Reason = "role" | "gear" | "hours" | "duty" | "meeting" | "absent" | "ok";
type Assign = Record<DutyId, Record<Role, Seat | null>>;
type World = { assign: Assign; absences: { who: Who; duty: DutyId }[] };
type Gap = { duty: DutyId; role: Role; who: Who };
type Trial = { who: Who; rule: number; reason: Reason };
type Post = { seat: Seat; duty: DutyId; role: Role };
type Move = Post & { from: Seat };
type Plan = { moves: Move[]; leaving: Post[]; standby: number; unmet: number[] };

const text = byLanguage(
  {
    caption: "スタッフと勤務はイメージです",
    address: "シフト",
    title: "シフト表",
    range: "1〜7日",
    label: "スタッフごと、日ごとの勤務の表",
    dayBefore: "",
    dayAfter: "日",
    days: (a: number, b: number) => `${a}〜${b}日`,
    dot: " ・ ",
    staff: (w: string) => `スタッフ${w}`,
    standby: "待機の要員",
    role: { main: "主", sub: "副" },
    dutyWord: "勤務",
    duty: (d: string) => `勤務${d}`,
    novice: "経験が浅い",
    meeting: "会議",
    absent: "欠員",
    overnight: "泊まり",
    load: "週の勤務時間",
    markAbsent: "欠員にする",
    allSet: "すべての勤務に、主と副がそろっています",
    gap: (days: string, d: string, role: string) => `${days}の勤務${d}に、${role}がいません`,
    solve: "組み直し案を作る",
    solving: "組み直し案を作っています",
    trying: (w: string) => `スタッフ${w}を確かめています`,
    swapping: "入れ替えを探しています",
    plan: (who: string, d: string, role: string) => `案：${who}が、勤務${d}の${role}に入る`,
    planMeta: (n: number, s: number) => `変更 ${n}件 ・ 待機の要員 ${s}人`,
    discard: "やめる",
    apply: "この案で確定",
    applied: "組み直しを確定しました",
    rules: "条件",
    must: "必ず守る",
    prefer: "できれば守る",
    ruleNames: [
      "主と副を組む",
      "担当できる機材",
      "週の勤務時間の上限",
      "ほかの勤務・会議と重ねない",
      "待機の要員を使わない",
      "経験の浅い人は、経験のある人と組む",
    ],
    allMet: "すべて満たす",
    notMet: (n: number) => `${n}件を満たさない`,
    checking: "確かめています",
    reason: (r: Reason, gear: string) =>
      ({
        role: "副は、主の代わりになれない",
        gear: `機材${gear}を担当できない`,
        hours: "週の勤務時間の上限を超える",
        duty: "ほかの勤務と重なる",
        meeting: "会議と重なる",
        absent: "その日は欠員",
        ok: "条件をすべて満たす",
      })[r],
  },
  {
    en: {
      caption: "Staff and duties are illustrative",
      address: "Shifts",
      title: "Shift schedule",
      range: "Days 1–7",
      label: "Duties by staff member and day",
      dayBefore: "Day ",
      dayAfter: "",
      days: (a: number, b: number) => `Days ${a}–${b}`,
      dot: " · ",
      staff: (w: string) => `Staff ${w}`,
      standby: "Standby staff",
      role: { main: "Main", sub: "Sub" },
      dutyWord: "Duty ",
      duty: (d: string) => `Duty ${d}`,
      novice: "Less experienced",
      meeting: "Meeting",
      absent: "Absent",
      overnight: "Overnight",
      load: "Weekly hours",
      markAbsent: "Mark as absent",
      allSet: "Every duty has a main and a sub",
      gap: (days: string, d: string, role: string) => `Duty ${d} on ${days.toLowerCase()} has no ${role.toLowerCase()}`,
      solve: "Rework shifts",
      solving: "Reworking shifts",
      trying: (w: string) => `Checking Staff ${w}`,
      swapping: "Looking for a swap",
      plan: (who: string, d: string, role: string) => `Plan: ${who} takes duty ${d} as ${role.toLowerCase()}`,
      planMeta: (n: number, s: number) => `${n} ${n === 1 ? "change" : "changes"} · ${s} standby staff`,
      discard: "Discard",
      apply: "Apply plan",
      applied: "Shifts updated",
      rules: "Constraints",
      must: "Must",
      prefer: "Prefer",
      ruleNames: [
        "Pair a main with a sub",
        "Equipment each person can handle",
        "Weekly hours cap",
        "No overlap with other duties or meetings",
        "Avoid using standby staff",
        "Pair less experienced staff with experienced staff",
      ],
      allMet: "All met",
      notMet: (n: number) => `${n} not met`,
      checking: "Checking",
      reason: (r: Reason, gear: string) =>
        ({
          role: "A sub can't cover for a main",
          gear: `Can't handle equipment ${gear}`,
          hours: "Would exceed the weekly hours cap",
          duty: "Overlaps another duty",
          meeting: "Overlaps a meeting",
          absent: "Absent on those days",
          ok: "Meets every constraint",
        })[r],
    },
  },
);

const dutyIds: DutyId[] = ["W", "X", "Y", "Z"];
const roles: Role[] = ["main", "sub"];
const crew: Who[] = ["A", "B", "C", "D", "E", "F"];

const duties: Record<DutyId, { start: number; len: number; gear: string }> = {
  W: { start: 1, len: 2, gear: "①" },
  X: { start: 1, len: 2, gear: "②" },
  Y: { start: 3, len: 3, gear: "①" },
  Z: { start: 6, len: 2, gear: "①" },
};

const staff: Record<Who, { role: Role; gear: string; novice?: boolean; meetings: number[] }> = {
  A: { role: "main", gear: "①②", meetings: [1] },
  B: { role: "main", gear: "①", meetings: [] },
  C: { role: "main", gear: "②", meetings: [6] },
  D: { role: "sub", gear: "①②", meetings: [] },
  E: { role: "sub", gear: "①", novice: true, meetings: [] },
  F: { role: "main", gear: "①②", meetings: [] },
};

const start: World = {
  assign: {
    W: { main: "F", sub: "E" },
    X: { main: "C", sub: "D" },
    Y: { main: "B", sub: "E" },
    Z: { main: "F", sub: "D" },
  },
  absences: [],
};

const cap = 6;
const meetingLoad = 0.5;
const autoPace = {
  start: 380,
  step: 1000,
  judge: 470,
  hunt: 600,
  huntLen: 1700,
  tickStart: 180,
  tick: 150,
  settle: 1500,
};
const handPace = { start: 150, step: 320, judge: 150, hunt: 200, huntLen: 600, tickStart: 80, tick: 60, settle: 600 };
const ringScale = 8;

const lastDay = (d: DutyId) => duties[d].start + duties[d].len - 1;
const overlaps = (a: DutyId, b: DutyId) => duties[a].start <= lastDay(b) && duties[b].start <= lastDay(a);
const rowOf = (seat: Seat) => (seat === "S" ? crew.length : crew.indexOf(seat));
const other = (role: Role): Role => (role === "main" ? "sub" : "main");

const postsOf = (w: World, seat: Seat): Post[] =>
  dutyIds.flatMap((duty) =>
    roles.filter((role) => w.assign[duty][role] === seat).map((role) => ({ seat, duty, role })),
  );

const loadOf = (w: World, who: Who) =>
  postsOf(w, who).reduce((n, p) => n + duties[p.duty].len, 0) + staff[who].meetings.length * meetingLoad;

const absentOn = (w: World, who: Who, duty: DutyId) => w.absences.some((a) => a.who === who && overlaps(a.duty, duty));

function judge(w: World, who: Who, duty: DutyId, role: Role): { rule: number; reason: Reason } {
  const p = staff[who];
  const d = duties[duty];
  if (role === "main" && p.role === "sub") return { rule: 0, reason: "role" };
  if (!p.gear.includes(d.gear)) return { rule: 1, reason: "gear" };
  if (loadOf(w, who) + d.len > cap) return { rule: 2, reason: "hours" };
  if (absentOn(w, who, duty)) return { rule: 3, reason: "absent" };
  if (postsOf(w, who).some((s) => overlaps(s.duty, duty))) return { rule: 3, reason: "duty" };
  if (p.meetings.some((m) => m >= d.start && m <= lastDay(duty))) return { rule: 3, reason: "meeting" };
  return { rule: -1, reason: "ok" };
}

function unmetOf(w: World) {
  const out: number[] = [];
  if (dutyIds.some((d) => roles.some((r) => w.assign[d][r] === "S"))) out.push(4);
  const green = (s: Seat | null) => s !== null && s !== "S" && Boolean(staff[s].novice);
  if (dutyIds.some((d) => green(w.assign[d].main) && green(w.assign[d].sub))) out.push(5);
  return out;
}

function settle(w: World, moves: Post[], leaving: Post[]): World {
  const assign = Object.fromEntries(dutyIds.map((d) => [d, { ...w.assign[d] }])) as Assign;
  leaving.forEach((p) => {
    assign[p.duty][p.role] = null;
  });
  moves.forEach((p) => {
    assign[p.duty][p.role] = p.seat;
  });
  return { assign, absences: w.absences };
}

function vacate(w: World, gap: Gap): World {
  const next = settle(w, [], [{ seat: gap.who, duty: gap.duty, role: gap.role }]);
  return { ...next, absences: [...w.absences, { who: gap.who, duty: gap.duty }] };
}

function solve(w: World, gap: Gap) {
  const partner = w.assign[gap.duty][other(gap.role)];
  const at = crew.indexOf(gap.who);
  const order = crew.map((_, k) => crew[(at + 1 + k) % crew.length]);
  const pool = order.filter((who) => who !== gap.who && who !== partner && !absentOn(w, who, gap.duty));
  const trials: Trial[] = pool.map((who) => ({ who, ...judge(w, who, gap.duty, gap.role) }));

  const make = (moves: Move[], leaving: Post[]): Plan => ({
    moves,
    leaving,
    standby: moves.filter((m) => m.seat === "S").length,
    unmet: unmetOf(settle(w, moves, leaving)),
  });
  const fill = (seat: Seat): Move => ({ seat, duty: gap.duty, role: gap.role, from: gap.who });

  const plans = trials.filter((x) => x.rule < 0).map((x) => make([fill(x.who)], []));
  pool.forEach((p) =>
    postsOf(w, p).forEach((post) => {
      const freed = settle(w, [], [post]);
      if (judge(freed, p, gap.duty, gap.role).rule >= 0) return;
      const placed = settle(freed, [fill(p)], []);
      order
        .filter((q) => q !== p && judge(placed, q, post.duty, post.role).rule < 0)
        .forEach((q) => plans.push(make([fill(p), { ...post, seat: q, from: p }], [post])));
    }),
  );
  plans.push(make([fill("S")], []));

  const cost = (p: Plan) => p.unmet.length * 10 + p.moves.length;
  const plan = plans.reduce((best, p) => (cost(p) < cost(best) ? p : best));
  return { trials, plan };
}

const drift = (plan: Plan): Record<string, number> =>
  Object.fromEntries(plan.moves.map((m) => [`${m.seat}${m.duty}`, rowOf(m.from) - rowOf(m.seat)]));

const span = (start: number, len: number): CSSProperties => ({ gridColumn: `${start + 1} / span ${len}` });

const hue: Record<DutyId, string> = { W: styles.hueW, X: styles.hueX, Y: styles.hueY, Z: styles.hueZ };
const roleClass: Record<Role, string> = { main: styles.main, sub: styles.sub };
const face: Record<Who, string> = {
  A: styles.faceA,
  B: styles.faceB,
  C: styles.faceC,
  D: styles.faceD,
  E: styles.faceE,
  F: styles.faceF,
};
const statusTone: Record<Phase, string> = {
  idle: styles.toneOk,
  absent: styles.toneNg,
  solving: styles.toneBusy,
  plan: styles.tonePlan,
  done: styles.toneOk,
};
const dayTone: Partial<Record<Phase, string>> = {
  absent: styles.dayNg,
  solving: styles.dayBusy,
  plan: styles.dayPlan,
};
const bandTone: Record<Phase, string> = {
  idle: styles.bandOff,
  absent: styles.bandNg,
  solving: styles.bandBusy,
  plan: styles.bandPlan,
  done: styles.bandOff,
};
type RuleState = "ok" | "ng" | "busy";
const ruleTone: Record<RuleState, string> = { ok: styles.ruleOk, ng: styles.ruleNg, busy: styles.ruleBusy };

const paths = {
  moon: "M20.6 13.6A8.6 8.6 0 1 1 10.4 3.4a6.7 6.7 0 0 0 10.2 10.2z",
  userX:
    "M10 11a3.6 3.6 0 1 0 0-7.2A3.6 3.6 0 0 0 10 11zM3.4 20.2a6.6 6.6 0 0 1 11.2-4.7M16.6 15.6l4.2 4.2M20.8 15.6l-4.2 4.2",
  sprout:
    "M12 20.5v-8.2M12 12.3c0-4.3 2.9-6.8 7.4-6.8 0 4.3-2.9 6.8-7.4 6.8zM12 14.6c0-3.4-2.4-5.6-6.2-5.6 0 3.4 2.4 5.6 6.2 5.6z",
  xmark: "M7 7l10 10M17 7 7 17",
  alert: "M12 4.2 3 19.5h18zM12 10.2v4.1M12 16.9v.1",
} as const;

function Icon({ name, className, fill }: { name: keyof typeof paths; className?: string; fill?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function Ring({
  who,
  base,
  add,
  over,
  novice,
  label,
}: {
  who: Who;
  base: number;
  add: number;
  over: boolean;
  novice?: boolean;
  label: string;
}) {
  const a = (base / ringScale) * 100;
  const b = (add / ringScale) * 100;
  const beyond = base + add > cap;
  return (
    <span className={styles.ring} role="img" aria-label={label}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="14" pathLength={100} className={styles.ringTrack} />
        <circle cx="16" cy="16" r="14" pathLength={100} className={styles.ringBase} strokeDasharray={`${a} 100`} />
        <circle
          cx="16"
          cy="16"
          r="14"
          pathLength={100}
          className={cx(styles.ringAdd, over ? styles.ringOver : styles.ringUp)}
          strokeDasharray={`0 ${a} ${b} 100`}
        />
        {beyond ? <line x1="16" y1="-0.8" x2="16" y2="4.8" className={styles.ringCap} /> : null}
      </svg>
      <span className={cx(styles.face, face[who])}>{who}</span>
      {novice ? (
        <span className={styles.novice}>
          <Icon name="sprout" />
        </span>
      ) : null}
    </span>
  );
}

function Moons({ len }: { len: number }) {
  return (
    <>
      {Array.from({ length: len - 1 }, (_, k) => (
        <span key={k} className={styles.moon} style={{ left: `${((k + 1) / len) * 100}%` }}>
          <Icon name="moon" fill />
        </span>
      ))}
    </>
  );
}

function Spinner() {
  return <span className={styles.spin} aria-hidden="true" />;
}

export function ShiftDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const [world, setWorld] = useState<World>(start);
  const [phase, setPhase] = useState<Phase>("idle");
  const [gap, setGap] = useState<Gap | null>(null);
  const [area, setArea] = useState<DutyId>("Y");
  const [menu, setMenu] = useState<string | null>(null);
  const [trial, setTrial] = useState(-1);
  const [judged, setJudged] = useState(false);
  const [hunting, setHunting] = useState(false);
  const [checked, setChecked] = useState(0);
  const [fresh, setFresh] = useState<Record<string, number>>({});
  const slot = useRef<HTMLSpanElement>(null);
  const timers = useRef<number[]>([]);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  useEffect(() => {
    if (menu === null) return;
    const away = (e: PointerEvent) => {
      if (!slot.current?.contains(e.target as Node)) setMenu(null);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [menu]);

  const solution = useMemo(() => (gap ? solve(world, gap) : null), [world, gap]);
  const unmet = useMemo(() => unmetOf(world), [world]);
  const plan = solution?.plan ?? null;
  const trials = solution?.trials ?? [];
  const now = trial >= 0 ? (trials[trial] ?? null) : null;

  const markAbsent = (who: Who, duty: DutyId, role: Role) => {
    clear();
    const next = { who, duty, role };
    setMenu(null);
    setWorld((w) => vacate(w, next));
    setGap(next);
    setArea(duty);
    setTrial(-1);
    setJudged(false);
    setHunting(false);
    setChecked(0);
    setFresh({});
    setPhase("absent");
  };

  const run = (e: MouseEvent) => {
    if (!solution) return;
    clear();
    setTrial(-1);
    setJudged(false);
    setHunting(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setChecked(6);
      setPhase("plan");
      return;
    }
    const pace = e.nativeEvent.isTrusted ? handPace : autoPace;
    setPhase("solving");
    setChecked(0);
    const steps = solution.trials.length;
    solution.trials.forEach((_, k) => {
      later(pace.start + k * pace.step, () => {
        setTrial(k);
        setJudged(false);
      });
      later(pace.start + k * pace.step + pace.judge, () => setJudged(true));
    });
    let found = steps ? pace.start + (steps - 1) * pace.step + pace.judge : 0;
    const { moves, leaving } = solution.plan;
    if (leaving.length > 0 || moves[0].seat === "S") {
      later(found + pace.hunt, () => {
        setTrial(-1);
        setHunting(true);
      });
      found += pace.huntLen;
    }
    [1, 2, 3, 4, 5, 6].forEach((n) => later(found + pace.tickStart + n * pace.tick, () => setChecked(n)));
    later(found + pace.settle, () => {
      setPhase("plan");
      setTrial(-1);
      setHunting(false);
    });
  };

  const apply = () => {
    if (!plan) return;
    clear();
    setWorld((w) => settle(w, plan.moves, plan.leaving));
    setFresh(drift(plan));
    setGap(null);
    setPhase("done");
  };

  const reset = useCallback(() => {
    clear();
    setWorld(start);
    setPhase("idle");
    setGap(null);
    setArea("Y");
    setMenu(null);
    setTrial(-1);
    setJudged(false);
    setHunting(false);
    setChecked(0);
    setFresh({});
  }, [clear]);

  const script = useCallback(async (s: Script) => {
    await s.wait(1000);
    await s.tap("bar-by");
    await s.wait(650);
    await s.tap("absent");
    await s.wait(1300);
    await s.tap("solve");
    await s.wait(7200);
    await s.tap("apply");
    await s.wait(2600);
  }, []);

  const canMark = phase === "idle" || phase === "done";
  const moving = phase === "plan" && plan ? drift(plan) : fresh;

  const ruleState = (i: number): RuleState => {
    if (phase === "absent") return i === 0 || unmet.includes(i) ? "ng" : "ok";
    if (phase === "solving") {
      if (i < checked) return plan?.unmet.includes(i) ? "ng" : "ok";
      if (now && judged && now.rule === i) return "ng";
      return "busy";
    }
    if (phase === "plan") return plan?.unmet.includes(i) ? "ng" : "ok";
    return unmet.includes(i) ? "ng" : "ok";
  };
  const misses = phase === "absent" ? 1 + unmet.length : phase === "plan" ? (plan?.unmet.length ?? 0) : unmet.length;
  const summary = phase === "solving" ? "busy" : misses ? "ng" : "ok";

  const ringOf = (who: Who) => {
    let base = loadOf(world, who);
    let add = 0;
    if (phase === "solving" && gap && now?.who === who && (now.reason === "hours" || now.reason === "ok")) {
      add = duties[gap.duty].len;
    }
    if (phase === "plan" && plan) {
      plan.leaving.filter((p) => p.seat === who).forEach((p) => (base -= duties[p.duty].len));
      plan.moves.filter((m) => m.seat === who).forEach((m) => (add += duties[m.duty].len));
    }
    return { base, add, over: base + add > cap };
  };

  const dutyLabel = (id: DutyId, role: Role) => (
    <span className={styles.barText}>
      <b className={cx(styles.roleWord, lang === "en" && styles.long)}>{t.role[role]}</b>
      <span className={styles.dutyName}>
        <span className={styles.long}>{t.dutyWord}</span>
        {id}
      </span>
    </span>
  );

  const bar = (seat: Seat, { duty, role }: Post, mode: "set" | "suggest" | "leaving") => {
    const d = duties[duty];
    const key = `${seat}${duty}`;
    const open = menu === key;
    const dy = moving[key];
    const paired = phase === "plan" && gap?.duty === duty && mode === "set";
    const style = dy === undefined ? span(d.start, d.len) : ({ ...span(d.start, d.len), "--dy": dy } as CSSProperties);
    return (
      <span
        key={`b${duty}`}
        ref={open ? slot : undefined}
        className={cx(styles.slot, open && styles.slotOpen, dy !== undefined && styles.moved)}
        style={style}
      >
        <button
          type="button"
          className={cx(
            styles.bar,
            hue[duty],
            mode === "suggest" ? styles.suggest : roleClass[role],
            mode === "leaving" && styles.leaving,
            open && styles.barOpen,
            paired && styles.paired,
          )}
          disabled={!canMark || seat === "S"}
          onClick={() => setMenu((m) => (m === key ? null : key))}
          aria-expanded={seat === "S" ? undefined : open}
          aria-haspopup={seat === "S" ? undefined : "menu"}
          data-demo={`bar-${key.toLowerCase()}`}
        >
          <span className="visually-hidden">
            {seat === "S" ? t.standby : t.staff(seat)}
            {t.dot}
          </span>
          {dutyLabel(duty, role)}
          <span className={styles.gear}>{d.gear}</span>
          <Moons len={d.len} />
        </button>
        {open && seat !== "S" ? (
          <span className={styles.menu} role="menu">
            <span className={styles.menuHead}>
              <b>
                {t.staff(seat)}
                {t.dot}
                {t.duty(duty)}
              </b>
              <small>
                {t.days(d.start, lastDay(duty))}
                {t.dot}
                {t.role[role]}
              </small>
            </span>
            <button
              type="button"
              role="menuitem"
              className={styles.menuItem}
              onClick={() => markAbsent(seat, duty, role)}
              data-demo="absent"
            >
              <Icon name="userX" />
              {t.markAbsent}
            </button>
          </span>
        ) : null}
      </span>
    );
  };

  const barsOf = (seat: Seat) => {
    const leaving = phase === "plan" && plan ? plan.leaving.filter((p) => p.seat === seat) : [];
    const coming = phase === "plan" && plan ? plan.moves.filter((m) => m.seat === seat) : [];
    return [
      ...postsOf(world, seat).map(
        (p) => ({ post: p, mode: leaving.some((l) => l.duty === p.duty) ? "leaving" : "set" }) as const,
      ),
      ...coming.map((m) => ({ post: m as Post, mode: "suggest" }) as const),
    ]
      .sort((a, b) => dutyIds.indexOf(a.post.duty) - dutyIds.indexOf(b.post.duty))
      .map(({ post, mode }) => bar(seat, post, mode));
  };

  const lead = plan?.moves[0] ?? null;
  const partner = gap ? world.assign[gap.duty][other(gap.role)] : null;
  const pair =
    phase === "plan" && gap && lead && partner
      ? ({
          "--top": Math.min(rowOf(lead.seat), rowOf(partner)),
          "--rows": Math.abs(rowOf(lead.seat) - rowOf(partner)),
          "--from": duties[gap.duty].start - 1,
        } as CSSProperties)
      : null;
  const banding = phase === "absent" || phase === "solving" || phase === "plan";
  const inArea = (day: number) => day >= duties[area].start && day <= lastDay(area);
  const gd = gap ? duties[gap.duty] : null;

  const statusLine =
    phase === "idle"
      ? t.allSet
      : phase === "absent" && gap
        ? t.gap(t.days(duties[gap.duty].start, lastDay(gap.duty)), gap.duty, t.role[gap.role])
        : phase === "solving"
          ? t.solving
          : phase === "plan" && lead
            ? t.plan(lead.seat === "S" ? t.standby : t.staff(lead.seat), lead.duty, t.role[lead.role])
            : t.applied;

  return (
    <Stage lang={lang} caption={t.caption} script={script} reset={reset}>
      <Browser address={t.address} className={styles.window}>
        <div className={cx(styles.app, lang === "en" && styles.en)}>
          <div className={styles.top}>
            <span className={styles.title}>
              <Glyph name="calendar" className={styles.titleIcon} />
              <b>{t.title}</b>
              <small>{t.range}</small>
            </span>
            <span className={cx(styles.legend, styles.legendTop)} aria-hidden="true">
              <span>
                <i className={styles.keyMain} />
                {t.role.main}
              </span>
              <span>
                <i className={styles.keySub} />
                {t.role.sub}
              </span>
              <span>
                <i className={styles.keyGap} />
                {t.absent}
              </span>
              <span>
                <Icon name="moon" fill className={styles.keyMoon} />
                {t.overnight}
              </span>
              <span>
                <Icon name="sprout" className={styles.keyNovice} />
                {t.novice}
              </span>
            </span>
          </div>

          <div className={cx(styles.status, statusTone[phase])} role="status">
            <span key={phase} className={cx(styles.statusIn, phase !== "idle" && styles.enter)}>
              <span className={styles.statusIcon}>
                {phase === "absent" ? (
                  <Icon name="alert" />
                ) : phase === "solving" ? (
                  <Spinner />
                ) : phase === "plan" ? (
                  <Glyph name="wand" stroke={2} />
                ) : (
                  <Glyph name="check" stroke={3} />
                )}
              </span>
              <span className={styles.statusText}>
                <b>{statusLine}</b>
                {phase === "solving" && (hunting || now) ? (
                  <small key={hunting ? "swap" : trial} className={styles.statusSub}>
                    {hunting || !now ? t.swapping : t.trying(now.who)}
                  </small>
                ) : phase === "plan" && plan ? (
                  <small className={styles.statusSub}>{t.planMeta(plan.moves.length, plan.standby)}</small>
                ) : null}
              </span>
              {phase === "absent" ? (
                <span className={styles.actions}>
                  <button type="button" className={styles.primary} onClick={run} data-demo="solve">
                    <Glyph name="wand" stroke={2} />
                    {t.solve}
                  </button>
                </span>
              ) : phase === "plan" ? (
                <span className={styles.actions}>
                  <button type="button" className={styles.ghostButton} onClick={() => setPhase("absent")}>
                    {t.discard}
                  </button>
                  <button type="button" className={styles.primary} onClick={apply} data-demo="apply">
                    {t.apply}
                  </button>
                </span>
              ) : null}
            </span>
          </div>

          <div className={styles.body}>
            <div className={styles.board} role="group" aria-label={t.label}>
              <div className={cx(styles.line, styles.head)} aria-hidden="true">
                <span />
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <span key={d} className={cx(styles.day, banding && inArea(d) && dayTone[phase])}>
                    <span className={styles.long}>{t.dayBefore}</span>
                    {d}
                    <span className={styles.long}>{t.dayAfter}</span>
                  </span>
                ))}
              </div>
              <div className={styles.rows}>
                <span className={styles.cols} aria-hidden="true" />
                <span
                  className={cx(styles.band, bandTone[phase])}
                  style={{ "--from": duties[area].start - 1, "--len": duties[area].len } as CSSProperties}
                  aria-hidden="true"
                />
                {pair ? <span className={styles.pairLine} style={pair} aria-hidden="true" /> : null}
                {crew.map((p, r) => {
                  const here = now?.who === p ? now : null;
                  return (
                    <div key={p} className={styles.line}>
                      <span className={styles.person}>
                        <Ring who={p} {...ringOf(p)} novice={staff[p].novice} label={t.load} />
                        <span className={styles.personText}>
                          <b className={styles.personName}>{t.staff(p)}</b>
                          <span className={styles.tags}>
                            <span className={cx(styles.tag, staff[p].role === "main" ? styles.tagMain : styles.tagSub)}>
                              {t.role[staff[p].role]}
                            </span>
                            <span className={cx(styles.tag, styles.tagGear)}>{staff[p].gear}</span>
                          </span>
                        </span>
                      </span>
                      {staff[p].meetings.map((d) => (
                        <span key={`m${d}`} className={styles.meetingCell} style={span(d, 1)}>
                          <span className={styles.meeting}>
                            <Glyph name="people" stroke={2} />
                            <span className={styles.meetingWord}>{t.meeting}</span>
                          </span>
                        </span>
                      ))}
                      {world.absences
                        .filter((a) => a.who === p)
                        .map((a) => (
                          <span
                            key={`g${a.duty}`}
                            className={styles.gapBar}
                            style={span(duties[a.duty].start, duties[a.duty].len)}
                          >
                            <Icon name="userX" className={styles.gapIcon} />
                            <span className={styles.gapWord}>{t.absent}</span>
                          </span>
                        ))}
                      {barsOf(p)}
                      {here && gd ? (
                        <span
                          key={`t${trial}`}
                          className={cx(styles.ghost, judged && (here.rule < 0 ? styles.ghostOk : styles.ghostNg))}
                          style={span(gd.start, gd.len)}
                        >
                          {judged ? (
                            here.rule < 0 ? (
                              <Glyph name="check" stroke={3} className={styles.ghostIcon} />
                            ) : (
                              <Icon name="xmark" className={styles.ghostIcon} />
                            )
                          ) : (
                            <Spinner />
                          )}
                          {judged ? (
                            <span className={cx(styles.tip, r === 0 && styles.tipBelow)}>
                              {t.reason(here.reason, gd.gear)}
                            </span>
                          ) : null}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
                <div className={cx(styles.line, styles.standby)}>
                  <span className={styles.person}>
                    <span className={styles.ring}>
                      <span className={cx(styles.face, styles.faceStandby)}>
                        <Glyph name="person" stroke={2} />
                      </span>
                    </span>
                    <span className={styles.personText}>
                      <b className={styles.personName}>{t.standby}</b>
                    </span>
                  </span>
                  <span className={styles.standbyLane} style={span(1, 7)} />
                  {barsOf("S")}
                </div>
              </div>
              <span className={cx(styles.legend, styles.legendFoot)} aria-hidden="true">
                <span>
                  <i className={styles.keyMain} />
                  {t.role.main}
                </span>
                <span>
                  <i className={styles.keySub} />
                  {t.role.sub}
                </span>
                <span>
                  <i className={styles.keyGap} />
                  {t.absent}
                </span>
                <span>
                  <Icon name="moon" fill className={styles.keyMoon} />
                  {t.overnight}
                </span>
                <span>
                  <Icon name="sprout" className={styles.keyNovice} />
                  {t.novice}
                </span>
              </span>
            </div>

            <aside className={styles.panel} aria-label={t.rules}>
              <div className={styles.panelHead}>
                <b>{t.rules}</b>
                <span
                  key={`${summary}${misses}`}
                  className={cx(
                    styles.summary,
                    phase !== "idle" && styles.rollIn,
                    summary === "ng" ? styles.summaryNg : summary === "busy" ? styles.summaryBusy : styles.summaryOk,
                  )}
                >
                  {summary === "busy" ? t.checking : misses ? t.notMet(misses) : t.allMet}
                </span>
              </div>
              <div className={styles.groups}>
                {(
                  [
                    [t.must, [0, 1, 2, 3]],
                    [t.prefer, [4, 5]],
                  ] as const
                ).map(([name, ids]) => (
                  <div key={name} className={styles.group}>
                    <p className={styles.groupName}>{name}</p>
                    <ul className={styles.ruleList}>
                      {ids.map((i) => {
                        const st = ruleState(i);
                        return (
                          <li key={i} className={cx(styles.rule, ruleTone[st])}>
                            <span key={st} className={styles.ruleIcon}>
                              {st === "busy" ? (
                                <Spinner />
                              ) : st === "ok" ? (
                                <Glyph name="check" stroke={3.2} />
                              ) : (
                                <Icon name="xmark" />
                              )}
                            </span>
                            {t.ruleNames[i]}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </Browser>
    </Stage>
  );
}
