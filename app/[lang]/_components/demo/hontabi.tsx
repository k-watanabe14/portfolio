"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { cx } from "@/lib/cx";
import { byLanguage, type Language } from "@/lib/languages";
import { Phone } from "./devices";
import { Glyph } from "./glyph";
import { Stage, type Script } from "./stage";
import styles from "./hontabi.module.css";

const text = byLanguage(
  {
    caption: "画面と名前はイメージです",
    member: "参加者のスマホ",
    staff: "運営のスマホ",
    memberShort: "参加者",
    staffShort: "運営",
    live: "本番",
    app: "Web アプリ",
    appSub: "画面・\u200Bサーバーの処理",
    db: "データベース",
    dbSub: "申込み・\u200B受付・\u200B本の記録",
    dev: "開発",
    steps: ["Issue", "AI エージェント", "テスト・CI", "本番へ反映"],
    shipped: "更新",
    events: "イベント",
    kind: "読書会",
    title: "日曜の朝の読書会",
    when: "日曜 10:00–12:00",
    where: "都内のカフェ",
    going: (n: number) => `参加予定 ${n}人`,
    about: "好きな本を持ち寄って、テーブルごとに紹介し合います。",
    lastTime: "前回紹介された本",
    shelf: "みんなの本",
    open: "募集中",
    deadline: "申込締切 前日 21:00",
    apply: "申し込む",
    applied: "申し込み済み",
    cancelBy: "キャンセル期日 前日 21:00",
    cancel: "キャンセル",
    club: "本と旅人",
    today: "本日の読書会",
    place: "読書会 ・ 都内のカフェ",
    day: "日",
    planned: "参加予定",
    yourTable: "あなたのテーブル",
    guide: "本日のご案内",
    survey: "アンケートに答える",
    tabs: ["ホーム", "イベント", "マイページ"],
    admin: "管理画面",
    reception: "受付",
    headcount: "人数",
    count: (a: number, p: number) => `受付 ${a}／${p}人`,
    waiting: "受付前",
    done: "受付済み",
    people: (n: number) => `${n}人`,
    first: "初参加",
    table: "テーブル",
    tableN: (n: number) => `テーブル${n}`,
    checkin: "受付する",
    at: (time: string) => `${time} 受付`,
    names: ["佐藤 美咲", "鈴木 健太", "高橋 陽子", "田中 誠", "伊藤 結衣"],
    you: "山本 葵",
  },
  {
    en: {
      caption: "Screens and names are illustrative",
      member: "Member's phone",
      staff: "Organizer's phone",
      memberShort: "Member",
      staffShort: "Organizer",
      live: "Production",
      app: "Web app",
      appSub: "Screens and server logic",
      db: "Database",
      dbSub: "Sign-ups, check-ins, books",
      dev: "Development",
      steps: ["Issue", "AI agent", "Tests and CI", "Deploy"],
      shipped: "Updated",
      events: "Events",
      kind: "Book club",
      title: "Sunday Morning Book Club",
      when: "Sun 10:00–12:00",
      where: "A café in Tokyo",
      going: (n: number) => `${n} going`,
      about: "Bring a book you love and share it with your table.",
      lastTime: "Books shared last time",
      shelf: "Members' books",
      open: "Open",
      deadline: "Closes 21:00 the day before",
      apply: "Sign up",
      applied: "Signed up",
      cancelBy: "Cancel by 21:00 the day before",
      cancel: "Cancel",
      club: "Hon to Tabibito",
      today: "Today's book club",
      place: "Book club · A café in Tokyo",
      day: "Sun",
      planned: "Going",
      yourTable: "Your table",
      guide: "Today's guide",
      survey: "Answer the survey",
      tabs: ["Home", "Events", "My page"],
      admin: "Admin",
      reception: "Check-in",
      headcount: "Headcount",
      count: (a: number, p: number) => `In ${a} / ${p}`,
      waiting: "Waiting",
      done: "Checked in",
      people: (n: number) => `${n}`,
      first: "First time",
      table: "Table",
      tableN: (n: number) => `Table ${n}`,
      checkin: "Check in",
      at: (time: string) => `In at ${time}`,
      names: ["Misaki Sato", "Kenta Suzuki", "Yoko Takahashi", "Makoto Tanaka", "Yui Ito"],
      you: "Aoi Yamamoto",
    },
  },
);

type Text = (typeof text)["ja"];
type Person = {
  id: string;
  name: string;
  first?: boolean;
  you?: boolean;
  done: boolean;
  table?: number;
  at?: string;
  leaving?: boolean;
  fresh?: boolean;
};
type Path = "up" | "down" | "save";
type Side = "member" | "staff";

const hop = 440;
const stepIcons = ["issue", "sparkle", "flask", "upload"] as const;
const pathClass = { up: styles.up, down: styles.down, save: styles.save };
const evening = "20:14";
const morning = "9:52";

const startRoster = (t: Text): Person[] => [
  { id: "b", name: t.names[1], done: true, table: 2, at: "9:44" },
  { id: "a", name: t.names[0], done: true, table: 1, at: "9:41" },
  { id: "c", name: t.names[2], first: true, done: false },
  { id: "d", name: t.names[3], done: false },
  { id: "e", name: t.names[4], done: false },
];

function Roll({ value }: { value: string }) {
  return (
    <span key={value} className={styles.roll}>
      {value}
    </span>
  );
}

export function HontabiDemo({ lang }: { lang: Language }) {
  const t = text[lang];
  const [roster, setRoster] = useState<Person[]>(() => startRoster(t));
  const [signed, setSigned] = useState(false);
  const [screen, setScreen] = useState<"event" | "home">("event");
  const [checked, setChecked] = useState(false);
  const [myTable, setMyTable] = useState<number>();
  const [clock, setClock] = useState(evening);
  const [open, setOpen] = useState<string | null>(null);
  const [pick, setPick] = useState<number>();
  const [flow, setFlow] = useState<{ id: number; path: Path } | null>(null);
  const [focus, setFocus] = useState<Side>("member");
  const [dev, setDev] = useState(-1);
  const [shipped, setShipped] = useState(0);
  const timers = useRef<number[]>([]);
  const jump = useRef<number>(undefined);
  const flowId = useRef(0);

  const later = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }, []);

  useEffect(() => () => timers.current.forEach((id) => clearTimeout(id)), []);

  const send = useCallback(
    (path: Path, arrive?: () => void) => {
      flowId.current += 1;
      const id = flowId.current;
      const span = path === "save" ? hop * 2 : hop * 3;
      setFlow({ id, path });
      later(span, () => arrive?.());
      later(span + 200, () => setFlow((f) => (f?.id === id ? null : f)));
    },
    [later],
  );

  const apply = () => {
    if (signed) return;
    setSigned(true);
    send("up", () => {
      setRoster((r) => [...r, { id: "you", name: t.you, you: true, first: true, done: false, fresh: true }]);
      setFocus("staff");
      jump.current = later(1900, () => {
        setClock(morning);
        setScreen("home");
        setFocus("member");
      });
    });
  };

  const cancel = () => {
    setSigned(false);
    clearTimeout(jump.current);
    send("up", () => setRoster((r) => r.filter((p) => !p.you)));
  };

  const runDev = useCallback(() => {
    setDev(0);
    [1, 2, 3, 4].forEach((k) => later(680 * k, () => setDev(k)));
    later(680 * 4 + 140, () => setShipped((n) => n + 1));
  }, [later]);

  const toggle = (id: string) => {
    setOpen((o) => (o === id ? null : id));
    setPick(undefined);
  };

  const checkin = (id: string) => {
    const table = pick;
    const at = clock;
    const you = roster.find((p) => p.id === id)?.you;
    setOpen(null);
    setRoster((r) => r.map((p) => (p.id === id ? { ...p, leaving: true } : p)));
    later(300, () =>
      setRoster((r) => {
        const me = r.find((p) => p.id === id);
        if (!me) return r;
        const rest = r.filter((p) => p.id !== id).map((p) => ({ ...p, fresh: false }));
        return [{ ...me, done: true, leaving: false, fresh: true, table, at }, ...rest];
      }),
    );
    if (you) {
      send("down", () => {
        setChecked(true);
        setMyTable(table);
        setFocus("member");
      });
    } else send("save");
  };

  const reset = useCallback(() => {
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
    setRoster(startRoster(t));
    setSigned(false);
    setScreen("event");
    setChecked(false);
    setMyTable(undefined);
    setClock(evening);
    setOpen(null);
    setPick(undefined);
    setFlow(null);
    setFocus("member");
    setDev(-1);
    setShipped(0);
  }, [t]);

  const script = useCallback(
    async (s: Script) => {
      await s.wait(700);
      await s.tap("apply");
      await s.wait(3300);
      setFocus("staff");
      await s.wait(700);
      await s.tap("row-you");
      await s.wait(650);
      await s.tap("table-3");
      await s.wait(450);
      await s.tap("checkin");
      await s.wait(2300);
      runDev();
      await s.wait(4300);
    },
    [runDev],
  );

  const bring = (side: Side) => (e: MouseEvent) => {
    if (focus === side) return;
    e.preventDefault();
    e.stopPropagation();
    setFocus(side);
  };

  const waiting = roster.filter((p) => !p.done);
  const done = roster.filter((p) => p.done);
  const planned = roster.length;
  const flowClass = flow ? pathClass[flow.path] : undefined;

  return (
    <Stage lang={lang} caption={t.caption} pointer="touch" script={script} reset={reset}>
      <div className={cx(styles.scene, focus === "staff" && styles.staffFront)}>
        <div className={styles.arch}>
          <div className={cx(styles.live, flowClass)} key={flow?.id ?? 0} aria-hidden="true">
            <span className={styles.lane}>{t.live}</span>
            <span className={styles.runtime}>
              <span className={styles.half}>
                <span className={styles.end}>{t.memberShort}</span>
                <span className={styles.wire}>
                  <i />
                </span>
              </span>
              <span className={cx(styles.node, styles.app)}>
                <Glyph name="server" className={styles.nodeIcon} />
                <span>
                  {t.app}
                  <small>{t.appSub}</small>
                </span>
                {shipped ? (
                  <b key={shipped} className={styles.update}>
                    {t.shipped}
                  </b>
                ) : null}
              </span>
              <span className={styles.half}>
                <span className={cx(styles.wire, styles.wireB)}>
                  <i />
                </span>
                <span className={styles.end}>{t.staffShort}</span>
              </span>
            </span>
            <span className={styles.drop}>
              <i />
            </span>
            <span className={cx(styles.node, styles.db)}>
              <Glyph name="database" className={styles.nodeIcon} />
              <span>
                {t.db}
                <small>{t.dbSub}</small>
              </span>
            </span>
          </div>
          <button type="button" className={styles.dev} onClick={runDev} data-demo="dev">
            <span className={styles.lane}>{t.dev}</span>
            <span className={styles.steps}>
              {t.steps.map((step, i) => (
                <span key={step} className={cx(styles.step, dev > i && styles.stepDone, dev === i && styles.stepNow)}>
                  <span className={styles.stepMark}>
                    <Glyph name={dev > i ? "check" : stepIcons[i]} stroke={dev > i ? 3 : 1.8} />
                  </span>
                  {step}
                </span>
              ))}
            </span>
          </button>
        </div>

        <div className={cx(styles.side, styles.memberSide)} onClickCapture={bring("member")}>
          <span className={styles.label}>{t.member}</span>
          <Phone time={clock} className={styles.phone}>
            <div className={cx(styles.screens, screen === "home" && styles.atHome)}>
              <div className={styles.event}>
                <div className={styles.nav}>
                  <Glyph name="back" className={styles.navIcon} />
                  <span>{t.events}</span>
                </div>
                <div className={styles.eventBody}>
                  <span className={styles.kind}>{t.kind}</span>
                  <span className={styles.eventTitle}>{t.title}</span>
                  <span className={styles.meta}>
                    <Glyph name="calendar" />
                    {t.when}
                  </span>
                  <span className={styles.meta}>
                    <Glyph name="pin" />
                    {t.where}
                  </span>
                  <span className={styles.meta}>
                    <Glyph name="people" />
                    <Roll value={t.going(planned)} />
                  </span>
                  <span className={styles.about}>{t.about}</span>
                  <span className={styles.small}>{t.lastTime}</span>
                  <span className={styles.covers} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
                <div className={styles.bar}>
                  {signed ? (
                    <>
                      <span className={cx(styles.barText, styles.swap)}>
                        <b className={styles.applied}>
                          <Glyph name="check" stroke={2.6} />
                          {t.applied}
                        </b>
                        <small>{t.cancelBy}</small>
                      </span>
                      <button type="button" className={cx(styles.button, styles.ghost, styles.swap)} onClick={cancel}>
                        {t.cancel}
                      </button>
                    </>
                  ) : (
                    <>
                      <span className={styles.barText}>
                        <b className={styles.openNow}>{t.open}</b>
                        <small>{t.deadline}</small>
                      </span>
                      <button type="button" className={styles.button} onClick={apply} data-demo="apply">
                        {t.apply}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className={styles.home}>
                <span className={styles.club}>{t.club}</span>
                <span className={styles.section}>{t.today}</span>
                <div className={styles.card}>
                  <div className={styles.cardTop}>
                    <span className={styles.date}>
                      <b>{t.day}</b>
                      <small>10:00</small>
                    </span>
                    <span className={styles.cardMain}>
                      <b>{t.title}</b>
                      <small>{t.place}</small>
                      {myTable ? (
                        <span className={styles.yourTable}>
                          {t.yourTable}
                          <i>{myTable}</i>
                        </span>
                      ) : null}
                    </span>
                    {checked ? null : <span className={styles.pill}>{t.planned}</span>}
                  </div>
                  <span className={styles.linkRow}>
                    <i>
                      <Glyph name="scroll" />
                    </i>
                    {t.guide}
                    <Glyph name="next" className={styles.chev} />
                  </span>
                  {checked ? (
                    <span className={cx(styles.linkRow, styles.fresh)}>
                      <i>
                        <Glyph name="pen" />
                      </i>
                      {t.survey}
                      <Glyph name="next" className={styles.chev} />
                    </span>
                  ) : null}
                </div>
                <span className={cx(styles.section, styles.shelfTitle)}>{t.shelf}</span>
                <span className={cx(styles.covers, styles.shelf)} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <div className={styles.tabs}>
                  {t.tabs.map((label, i) => (
                    <span key={label} className={cx(i === 0 && styles.tabOn)}>
                      <Glyph name={(["home", "ticket", "person"] as const)[i]} stroke={i === 0 ? 2 : 1.6} />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Phone>
        </div>

        <div className={cx(styles.side, styles.staffSide)} onClickCapture={bring("staff")}>
          <span className={styles.label}>{t.staff}</span>
          <Phone time={clock} tone="dark" className={cx(styles.phone, styles.adminPhone)}>
            <div className={styles.admin}>
              <div className={styles.adminHead}>{t.admin}</div>
              <div className={styles.adminNav}>
                <Glyph name="back" className={styles.navIcon} />
                <span>{t.reception}</span>
              </div>
              <div className={styles.adminEvent}>
                <b>{t.title}</b>
                <small>
                  {t.when} ・ {t.where}
                </small>
              </div>
              <div className={styles.counter}>
                <span>{t.headcount}</span>
                <b>
                  <Roll value={t.count(done.length, planned)} />
                </b>
              </div>
              <div className={styles.chips}>
                <span>
                  {t.waiting} <Roll value={String(waiting.length)} />
                </span>
                <span>
                  {t.done} <Roll value={String(done.length)} />
                </span>
              </div>
              <div className={styles.group}>
                <span>{t.waiting}</span>
                <small>
                  <Roll value={t.people(waiting.length)} />
                </small>
              </div>
              <ul className={styles.rows}>
                {waiting.map((p) => (
                  <li key={p.id} className={cx(styles.rowWrap, p.leaving && styles.leaving, p.fresh && styles.enter)}>
                    <div className={cx(styles.row, open === p.id && styles.rowOpen, p.you && p.fresh && styles.new)}>
                      <button
                        type="button"
                        className={styles.rowHead}
                        onClick={() => toggle(p.id)}
                        aria-expanded={open === p.id}
                        data-demo={p.you ? "row-you" : undefined}
                      >
                        <b>{p.name}</b>
                        {p.first ? <span className={styles.tag}>{t.first}</span> : null}
                        <Glyph name="down" className={styles.rowChev} />
                      </button>
                      {open === p.id ? (
                        <div className={styles.desk}>
                          <span className={styles.deskLabel}>{t.table}</span>
                          <span className={styles.tables}>
                            {[1, 2, 3, 4].map((n) => (
                              <button
                                key={n}
                                type="button"
                                className={cx(pick === n && styles.picked)}
                                onClick={() => setPick(n)}
                                aria-pressed={pick === n}
                                data-demo={`table-${n}`}
                              >
                                {n}
                              </button>
                            ))}
                          </span>
                          <button
                            type="button"
                            className={cx(styles.button, styles.full)}
                            onClick={() => checkin(p.id)}
                            data-demo="checkin"
                          >
                            {t.checkin}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
              <div className={styles.group}>
                <span>{t.done}</span>
                <small>
                  <Roll value={t.people(done.length)} />
                </small>
              </div>
              <ul className={styles.rows}>
                {done.map((p) => (
                  <li key={p.id} className={cx(styles.rowWrap, p.fresh && styles.enter)}>
                    <div className={cx(styles.row, styles.rowDone, p.you && p.fresh && styles.new)}>
                      <span className={styles.rowHead}>
                        <Glyph name="check" className={styles.tick} stroke={2.6} />
                        <b>{p.name}</b>
                        {p.table ? <span className={styles.tableTag}>{t.tableN(p.table)}</span> : null}
                      </span>
                      <small className={styles.when}>{p.at ? t.at(p.at) : null}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Phone>
        </div>
      </div>
    </Stage>
  );
}
