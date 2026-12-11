"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Browser } from "./devices";
import { Glyph } from "./glyph";
import { Stage, type Script } from "./stage";
import styles from "./shift.module.css";

const text = byLanguage(
  {
    caption: "スタッフと勤務はイメージです",
    address: "シフト",
    title: "シフト表",
    range: "1〜7日",
    label: "スタッフごと、日ごとの勤務の表",
    dayBefore: "",
    dayAfter: "日",
    staff: (w: string) => `スタッフ${w}`,
    standby: "待機の要員",
    role: { main: "主", sub: "副" },
    dutyWord: "勤務",
    novice: "経験が浅い",
    meeting: "会議",
    absent: "欠員",
    overnight: "泊まり",
    load: "週の勤務時間",
    menuTitle: "スタッフB ・ 勤務Y",
    menuSub: "3〜5日 ・ 主",
    markAbsent: "欠員にする",
    allSet: "すべての勤務に、主と副がそろっています",
    gap: "3〜5日の勤務Yに、主がいません",
    solve: "組み直し案を作る",
    solving: "組み直し案を作っています",
    trying: (w: string) => `スタッフ${w}を確かめています`,
    plan: "案：スタッフAが、勤務Yの主に入る",
    planMeta: "変更 1件 ・ 待機の要員 0人",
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
      "会議と重ねない",
      "待機の要員を使わない",
      "経験の浅い人は、経験のある人と組む",
    ],
    allMet: "すべて満たす",
    notMet: (n: number) => `${n}件を満たさない`,
    checking: "確かめています",
    reasons: ["機材①を担当できない", "副は、主の代わりになれない", "週の勤務時間の上限を超える", "条件をすべて満たす"],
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
      staff: (w: string) => `Staff ${w}`,
      standby: "Standby staff",
      role: { main: "Main", sub: "Sub" },
      dutyWord: "Duty ",
      novice: "Less experienced",
      meeting: "Meeting",
      absent: "Absent",
      overnight: "Overnight",
      load: "Weekly hours",
      menuTitle: "Staff B · Duty Y",
      menuSub: "Days 3–5 · Main",
      markAbsent: "Mark as absent",
      allSet: "Every duty has a main and a sub",
      gap: "Duty Y on days 3–5 has no main",
      solve: "Rework shifts",
      solving: "Reworking shifts",
      trying: (w: string) => `Checking Staff ${w}`,
      plan: "Plan: Staff A takes duty Y as main",
      planMeta: "1 change · 0 standby staff",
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
        "No overlap with meetings",
        "Avoid using standby staff",
        "Pair less experienced staff with experienced staff",
      ],
      allMet: "All met",
      notMet: (n: number) => `${n} not met`,
      checking: "Checking",
      reasons: [
        "Can't handle equipment ①",
        "A sub can't cover for a main",
        "Would exceed the weekly hours cap",
        "Meets every constraint",
      ],
    },
  },
);

type Who = "A" | "B" | "C" | "D" | "E" | "F";
type Role = "main" | "sub";
type DutyId = "W" | "X" | "Y" | "Z";
type Phase = "idle" | "absent" | "solving" | "plan" | "done";
type Person = {
  who: Who;
  role: Role;
  gear: string;
  novice?: boolean;
  shifts: [DutyId, Role][];
  meetings: number[];
  load: number;
};

const duties: Record<DutyId, { start: number; len: number; gear: string }> = {
  W: { start: 1, len: 2, gear: "①" },
  X: { start: 1, len: 2, gear: "②" },
  Y: { start: 3, len: 3, gear: "①" },
  Z: { start: 6, len: 2, gear: "①" },
};

const people: Person[] = [
  { who: "A", role: "main", gear: "①②", shifts: [], meetings: [1], load: 0.5 },
  { who: "B", role: "main", gear: "①", shifts: [["Y", "main"]], meetings: [], load: 3 },
  { who: "C", role: "main", gear: "②", shifts: [["X", "main"]], meetings: [6], load: 2.5 },
  { who: "D", role: "sub", gear: "①②", shifts: [["X", "sub"], ["Z", "sub"]], meetings: [], load: 4 },
  { who: "E", role: "sub", gear: "①", novice: true, shifts: [["W", "sub"], ["Y", "sub"]], meetings: [], load: 5 },
  { who: "F", role: "main", gear: "①②", shifts: [["W", "main"], ["Z", "main"]], meetings: [], load: 4 },
];

const ringScale = 8;
const ringCap = 6;
const span = (start: number, len: number): CSSProperties => ({ gridColumn: `${start + 1} / span ${len}` });

const trials = [
  { row: 2, ok: false, rule: 1 },
  { row: 3, ok: false, rule: 0 },
  { row: 5, ok: false, rule: 2 },
  { row: 0, ok: true, rule: -1 },
] as const;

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
  userX: "M10 11a3.6 3.6 0 1 0 0-7.2A3.6 3.6 0 0 0 10 11zM3.4 20.2a6.6 6.6 0 0 1 11.2-4.7M16.6 15.6l4.2 4.2M20.8 15.6l-4.2 4.2",
  sprout: "M12 20.5v-8.2M12 12.3c0-4.3 2.9-6.8 7.4-6.8 0 4.3-2.9 6.8-7.4 6.8zM12 14.6c0-3.4-2.4-5.6-6.2-5.6 0 3.4 2.4 5.6 6.2 5.6z",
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
  const beyond = base + add > ringCap;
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
  const [phase, setPhase] = useState<Phase>("idle");
  const [menu, setMenu] = useState(false);
  const [trial, setTrial] = useState(-1);
  const [judged, setJudged] = useState(false);
  const [checked, setChecked] = useState(0);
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
    if (!menu) return;
    const away = (e: PointerEvent) => {
      if (!slot.current?.contains(e.target as Node)) setMenu(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [menu]);

  const markAbsent = () => {
    setMenu(false);
    setPhase("absent");
  };

  const solve = useCallback(() => {
    clear();
    setPhase("solving");
    setTrial(-1);
    setJudged(false);
    setChecked(0);
    trials.forEach((_, k) => {
      later(380 + k * 1000, () => {
        setTrial(k);
        setJudged(false);
      });
      later(380 + k * 1000 + 470, () => setJudged(true));
    });
    const found = 380 + (trials.length - 1) * 1000 + 470;
    [1, 2, 3, 4, 5, 6].forEach((n) => later(found + 180 + n * 150, () => setChecked(n)));
    later(found + 1500, () => {
      setPhase("plan");
      setTrial(-1);
    });
  }, [clear, later]);

  const reset = useCallback(() => {
    clear();
    setPhase("idle");
    setMenu(false);
    setTrial(-1);
    setJudged(false);
    setChecked(0);
  }, [clear]);

  const script = useCallback(async (s: Script) => {
    await s.wait(1000);
    await s.tap("bar-b");
    await s.wait(650);
    await s.tap("absent");
    await s.wait(1300);
    await s.tap("solve");
    await s.wait(7200);
    await s.tap("apply");
    await s.wait(2600);
  }, []);

  const now = trial >= 0 ? trials[trial] : null;

  const ruleState = (i: number): RuleState => {
    if (phase === "absent") return i === 0 ? "ng" : "ok";
    if (phase === "solving") {
      if (i < checked) return "ok";
      if (now && judged && !now.ok && now.rule === i) return "ng";
      return "busy";
    }
    return "ok";
  };

  const ringOf = (r: number) => {
    const p = people[r];
    let base = p.load;
    if (p.who === "B" && phase !== "idle") base = 0;
    if (p.who === "A" && phase === "done") base = p.load + 3;
    const trying = phase === "solving" && now?.row === r && (r === 0 || r === 5);
    const add = trying || (phase === "plan" && r === 0) ? 3 : 0;
    return { base, add, over: r === 5 };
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

  const bar = (p: Person, [id, role]: [DutyId, Role]) => {
    const d = duties[id];
    const isGap = p.who === "B" && id === "Y";
    if (isGap && phase !== "idle") {
      return (
        <span key={id} className={styles.gapBar} style={span(d.start, d.len)}>
          <Icon name="userX" className={styles.gapIcon} />
          <span className={styles.gapWord}>{t.absent}</span>
        </span>
      );
    }
    const body = (
      <>
        {dutyLabel(id, role)}
        <span className={styles.gear}>{d.gear}</span>
        <Moons len={d.len} />
      </>
    );
    if (isGap) {
      return (
        <span key={id} ref={slot} className={styles.slot} style={span(d.start, d.len)}>
          <button
            type="button"
            className={cx(styles.bar, hue[id], roleClass[role], menu && styles.barOpen)}
            onClick={() => setMenu((m) => !m)}
            aria-expanded={menu}
            aria-haspopup="menu"
            data-demo="bar-b"
          >
            {body}
          </button>
          {menu ? (
            <span className={styles.menu} role="menu">
              <span className={styles.menuHead}>
                <b>{t.menuTitle}</b>
                <small>{t.menuSub}</small>
              </span>
              <button type="button" role="menuitem" className={styles.menuItem} onClick={markAbsent} data-demo="absent">
                <Icon name="userX" />
                {t.markAbsent}
              </button>
            </span>
          ) : null}
        </span>
      );
    }
    const paired = id === "Y" && role === "sub" && phase === "plan";
    return (
      <span key={id} className={cx(styles.bar, hue[id], roleClass[role], paired && styles.paired)} style={span(d.start, d.len)}>
        {body}
      </span>
    );
  };

  const banding = phase === "absent" || phase === "solving" || phase === "plan";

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
            <span key={phase} className={styles.statusIn}>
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
                <b>
                  {phase === "idle"
                    ? t.allSet
                    : phase === "absent"
                      ? t.gap
                      : phase === "solving"
                        ? t.solving
                        : phase === "plan"
                          ? t.plan
                          : t.applied}
                </b>
                {phase === "solving" && now ? (
                  <small key={trial} className={styles.statusSub}>
                    {t.trying(people[now.row].who)}
                  </small>
                ) : phase === "plan" ? (
                  <small className={styles.statusSub}>{t.planMeta}</small>
                ) : null}
              </span>
              {phase === "absent" ? (
                <span className={styles.actions}>
                  <button type="button" className={styles.primary} onClick={solve} data-demo="solve">
                    <Glyph name="wand" stroke={2} />
                    {t.solve}
                  </button>
                </span>
              ) : phase === "plan" ? (
                <span className={styles.actions}>
                  <button type="button" className={styles.ghostButton} onClick={() => setPhase("absent")}>
                    {t.discard}
                  </button>
                  <button type="button" className={styles.primary} onClick={() => setPhase("done")} data-demo="apply">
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
                  <span key={d} className={cx(styles.day, banding && d >= 3 && d <= 5 && dayTone[phase])}>
                    <span className={styles.long}>{t.dayBefore}</span>
                    {d}
                    <span className={styles.long}>{t.dayAfter}</span>
                  </span>
                ))}
              </div>
              <div className={styles.rows}>
                <span className={styles.cols} aria-hidden="true" />
                <span className={cx(styles.band, bandTone[phase])} aria-hidden="true" />
                {phase === "plan" ? <span className={styles.pairLine} aria-hidden="true" /> : null}
                {people.map((p, r) => {
                  const ring = ringOf(r);
                  const here = now?.row === r ? now : null;
                  return (
                    <div key={p.who} className={styles.line}>
                      <span className={styles.person}>
                        <Ring who={p.who} {...ring} novice={p.novice} label={t.load} />
                        <span className={styles.personText}>
                          <b className={styles.personName}>{t.staff(p.who)}</b>
                          <span className={styles.tags}>
                            <span className={cx(styles.tag, p.role === "main" ? styles.tagMain : styles.tagSub)}>
                              {t.role[p.role]}
                            </span>
                            <span className={cx(styles.tag, styles.tagGear)}>{p.gear}</span>
                          </span>
                        </span>
                      </span>
                      {p.meetings.map((d) => (
                        <span key={`m${d}`} className={styles.meetingCell} style={span(d, 1)}>
                          <span className={styles.meeting}>
                            <Glyph name="people" stroke={2} />
                            <span className={styles.meetingWord}>{t.meeting}</span>
                          </span>
                        </span>
                      ))}
                      {p.shifts.map((s) => bar(p, s))}
                      {here ? (
                        <span
                          key={`g${trial}`}
                          className={cx(styles.ghost, judged && (here.ok ? styles.ghostOk : styles.ghostNg))}
                          style={span(3, 3)}
                        >
                          {judged ? (
                            here.ok ? (
                              <Glyph name="check" stroke={3} className={styles.ghostIcon} />
                            ) : (
                              <Icon name="xmark" className={styles.ghostIcon} />
                            )
                          ) : (
                            <Spinner />
                          )}
                          {judged ? (
                            <span className={cx(styles.tip, r === 0 && styles.tipBelow)}>
                              {t.reasons[trial]}
                            </span>
                          ) : null}
                        </span>
                      ) : null}
                      {p.who === "A" && (phase === "plan" || phase === "done") ? (
                        <span
                          className={cx(styles.bar, styles.moved, hue.Y, phase === "plan" ? styles.suggest : styles.main)}
                          style={span(3, 3)}
                        >
                          {dutyLabel("Y", "main")}
                          <span className={styles.gear}>{duties.Y.gear}</span>
                          <Moons len={3} />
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
                  key={phase === "absent" ? "ng" : phase === "solving" ? "busy" : "ok"}
                  className={cx(
                    styles.summary,
                    phase === "absent" ? styles.summaryNg : phase === "solving" ? styles.summaryBusy : styles.summaryOk,
                  )}
                >
                  {phase === "absent" ? t.notMet(1) : phase === "solving" ? t.checking : t.allMet}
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
