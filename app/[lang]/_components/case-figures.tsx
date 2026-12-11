import Image from "next/image";
import type { ReactNode } from "react";
import library from "@/public/images/hontabi/library.png";
import map from "@/public/images/hontabi/map.png";
import gathering from "@/public/images/hontabi/gathering.jpg";
import occupancy from "@/public/images/cases/occupancy.jpg";
import type { Slug } from "@/lib/content";
import { byLanguage, type Language } from "@/lib/languages";
import { AreaIcon, MergeIcon, PersonIcon, ScanIcon } from "./icons";
import { cx } from "@/lib/cx";
import { OrderFigure } from "./order-figure";
import ui from "./site.module.css";
import styles from "./figures.module.css";

function Arrow({ dir = "right" }: { dir?: "right" | "down" }) {
  return <span className={cx(styles.figArrow, dir === "down" && styles.figArrowDown)} aria-hidden="true" />;
}

function Node({
  title,
  icon,
  tone = "plain",
  children,
}: {
  title: string;
  icon?: ReactNode;
  tone?: "plain" | "accent" | "line";
  children?: ReactNode;
}) {
  return (
    <div className={cx(styles.figNode, tone === "accent" && styles.figNodeAccent, tone === "line" && styles.figNodeLine)}>
      <p className={styles.figNodeH}>
        {icon}
        {title}
      </p>
      {children ? <div>{children}</div> : null}
    </div>
  );
}

function Mock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.figMock}>
      <p className={styles.figMockBar}>
        <span aria-hidden="true" />
        {title}
      </p>
      <div className={styles.figMockB}>{children}</div>
    </div>
  );
}

function Frame({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className={styles.fig}>
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function LineChart({ actual, forecast, label }: { actual: number[]; forecast: number[]; label: string }) {
  const all = [...actual, ...forecast];
  const max = Math.max(...all) * 1.1;
  const w = 280;
  const h = 120;
  const step = w / (all.length - 1);
  const y = (v: number) => h - (v / max) * h;
  const pts = (vs: number[], offset: number) => vs.map((v, i) => `${(i + offset) * step},${y(v)}`).join(" ");
  return (
    <svg className={styles.figChart} viewBox={`-4 -4 ${w + 8} ${h + 8}`} role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <line key={r} x1="0" x2={w} y1={h * r} y2={h * r} className={styles.figChartGrid} />
      ))}
      <polyline points={pts(actual, 0)} className={styles.figChartActual} />
      <polyline points={pts([actual[actual.length - 1], ...forecast], actual.length - 1)} className={styles.figChartForecast} />
    </svg>
  );
}

type Props = { lang: Language };

const common = byLanguage(
  {
    actual: "実績",
    forecast: "予測",
    illustrative: "画面と数値はイメージです",
    store: "店舗A ／ 商品A",
  },
  {
    en: {
      actual: "Actual",
      forecast: "Forecast",
      illustrative: "Screens and figures are illustrative",
      store: "Store A / Product A",
    },
  },
);

function Legend({ lang }: Props) {
  const t = common[lang];
  return (
    <p className={styles.figLegend}>
      <span className={styles.figLegendActual}>{t.actual}</span>
      <span className={styles.figLegendForecast}>{t.forecast}</span>
    </p>
  );
}

const demandText = byLanguage(
  {
    features: ["店舗", "商品・カテゴリ", "曜日・祝日", "天気・気温", "新商品", "イベント・販促", "欠品"],
    inputs: "使った情報",
    model: "需要予測のモデル",
    modelBody: "店舗×商品×日ごとに予測",
    dashboard: "予測のダッシュボード",
    chart: "商品Aの売上の実績と予測の折れ線",
    tomorrow: "明日の予測",
    tomorrowValue: "55個",
    error: "誤差の要因",
    errorValue: "イベントの日",
  },
  {
    en: {
      features: ["Store", "Product and category", "Day of week and holidays", "Weather and temperature", "New products", "Events and promotions", "Stockouts"],
      inputs: "Inputs",
      model: "Demand forecasting model",
      modelBody: "Forecasts by store × product × day",
      dashboard: "Forecast dashboard",
      chart: "Line chart of actual and forecast sales of product A",
      tomorrow: "Tomorrow's forecast",
      tomorrowValue: "55 units",
      error: "Source of error",
      errorValue: "Event day",
    },
  },
);

function DemandForecasting({ lang }: Props) {
  const t = demandText[lang];
  const c = common[lang];
  return (
    <Frame caption={c.illustrative}>
      <div className={styles.figRow}>
        <div className={styles.figCol}>
          <p className={styles.figLabel}>{t.inputs}</p>
          <ul className={styles.figTags}>
            {t.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <Arrow />
        <Node title={t.model} icon={<AreaIcon area="forecasting" size={20} />} tone="accent">
          {t.modelBody}
        </Node>
        <Arrow />
        <Mock title={t.dashboard}>
          <p className={styles.figMockH}>{c.store}</p>
          <Legend lang={lang} />
          <LineChart
            label={t.chart}
            actual={[42, 38, 40, 45, 52, 70, 64, 41, 39, 43]}
            forecast={[47, 55, 74, 66]}
          />
          <div className={styles.figKv}>
            <p>
              {t.tomorrow}
              <strong>{t.tomorrowValue}</strong>
            </p>
            <p className={styles.figKvWarn}>
              {t.error}
              <strong>{t.errorValue}</strong>
            </p>
          </div>
        </Mock>
      </div>
    </Frame>
  );
}

const orderText = byLanguage(
  { daily: "毎日の需要予測", chart: "商品Aの需要の実績と予測の折れ線" },
  { en: { daily: "Daily demand forecast", chart: "Line chart of actual and forecast demand for product A" } },
);

function OrderRecommendation({ lang }: Props) {
  const t = orderText[lang];
  const c = common[lang];
  return (
    <Frame caption={c.illustrative}>
      <OrderFigure
        lang={lang}
        chart={
          <Mock title={t.daily}>
            <p className={styles.figMockH}>{c.store}</p>
            <Legend lang={lang} />
            <LineChart
              label={t.chart}
              actual={[58, 54, 56, 53, 60, 36, 32, 57, 55, 52, 55]}
              forecast={[61, 38, 34]}
            />
          </Mock>
        }
      />
    </Frame>
  );
}

const documentText = byLanguage(
  {
    categories: ["配送・物流", "料金・請求", "手続き", "システム障害", "その他"],
    documents: "大量の文書",
    ingest: "取り込み・自動で分類",
    ingestBody: "正解データなしで、似た文書をまとめる",
    screen: "検索・分析の画面",
    search: "例：遅延",
    category: "分類",
    clusters: "似た文書のまとまり",
    clustersLabel: "トピックAからEのまとまりの大きさ",
    topic: "トピックA",
    cooccurrence: "共起語",
    words: ["配送", "再配達", "遅延", "天候", "問い合わせ"],
  },
  {
    en: {
      categories: ["Delivery and logistics", "Fees and billing", "Procedures", "System outages", "Other"],
      documents: "Large volumes of documents",
      ingest: "Ingest and classify automatically",
      ingestBody: "Group similar documents without labeled data",
      screen: "Search and analysis screen",
      search: "e.g. delay",
      category: "Categories",
      clusters: "Clusters of similar documents",
      clustersLabel: "Sizes of the clusters for topics A to E",
      topic: "Topic A",
      cooccurrence: "Co-occurring words",
      words: ["delivery", "redelivery", "delay", "weather", "inquiry"],
    },
  },
);

function DocumentAnalysis({ lang }: Props) {
  const t = documentText[lang];
  const sizes = [100, 74, 56, 40, 22];
  return (
    <Frame caption={common[lang].illustrative}>
      <div className={styles.figRow}>
        <div className={`${styles.figCol} ${styles.figDocs}`}>
          <span className={styles.figPages} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <p className={styles.figLabel}>{t.documents}</p>
        </div>
        <Arrow />
        <Node title={t.ingest} icon={<AreaIcon area="language" size={20} />} tone="accent">
          {t.ingestBody}
        </Node>
        <Arrow />
        <Mock title={t.screen}>
          <p className={styles.figSearch}>{t.search}</p>
          <div className={styles.figSplit}>
            <div>
              <p className={styles.figLabel}>{t.category}</p>
              <ul className={styles.figBars}>
                {t.categories.map((name, i) => (
                  <li key={name}>
                    <span>{name}</span>
                    <span className={styles.figBar} style={{ width: `${sizes[i] * 0.6}px` }} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className={styles.figLabel}>{t.clusters}</p>
              <svg className={styles.figBubbles} viewBox="0 0 160 110" role="img" aria-label={t.clustersLabel}>
                <circle cx="48" cy="42" r="34" className={styles.figBubbleMain} />
                <text x="48" y="46">
                  {t.topic}
                </text>
                <circle cx="112" cy="34" r="22" />
                <text x="112" y="38">B</text>
                <circle cx="96" cy="86" r="18" />
                <text x="96" y="90">C</text>
                <circle cx="138" cy="80" r="13" />
                <text x="138" y="84">D</text>
                <circle cx="22" cy="94" r="11" />
                <text x="22" y="98">E</text>
              </svg>
            </div>
          </div>
          <p className={styles.figLabel}>{t.cooccurrence}</p>
          <p className={styles.figCooc}>
            {t.words.map((word, i) => (i === 2 ? <strong key={word}>{word}</strong> : <span key={word}>{word}</span>))}
          </p>
        </Mock>
      </div>
    </Frame>
  );
}

const occupancyText = byLanguage(
  {
    caption: "写真と検出の結果はイメージです",
    alt: "カメラの映像のイメージ。部屋の中の5人を、人として検出している",
    room: "執務室A",
    count: "在室 5人",
    vacancy: "空室状況の表示",
    vacancyBody: "会議室や執務室の空きを見られる",
    air: "空調の制御",
    airBody: "人のいない部屋の空調を止める",
  },
  {
    en: {
      caption: "Photo and detection results are illustrative",
      alt: "Illustrative camera view, with the five people in the room detected as people",
      room: "Work area A",
      count: "5 people in the room",
      vacancy: "Room availability",
      vacancyBody: "See which meeting rooms and work areas are free",
      air: "Air conditioning control",
      airBody: "Turn off air conditioning in empty rooms",
    },
  },
);

function Occupancy({ lang }: Props) {
  const t = occupancyText[lang];
  const people = [
    [9.7, 47.3, 11.9, 20.8, 0.95],
    [28.4, 47.9, 19.6, 42.0, 0.98],
    [54.8, 42.0, 6.0, 19.0, 0.91],
    [70.2, 44.0, 5.4, 14.0, 0.88],
    [74.0, 44.6, 3.6, 6.8, 0.62],
  ] as const;
  const tagRight = new Set([0.62]);
  return (
    <Frame caption={t.caption}>
      <div className={styles.figRow}>
        <div className={styles.figCam}>
          <div className={styles.figCamView}>
            <Image src={occupancy} alt={t.alt} sizes="(max-width: 1055px) 100vw, 560px" />
            {people.map(([x, y, w, h, p]) => (
              <span
                key={x}
                className={cx(styles.figCamBox, tagRight.has(p) && styles.figCamBoxRight)}
                style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
                aria-hidden="true"
              >
                <span className={styles.figCamTag}>person {p.toFixed(2)}</span>
              </span>
            ))}
          </div>
        </div>
        <Arrow />
        <Node title={t.room} icon={<AreaIcon area="vision" size={20} />} tone="accent">
          <p className={styles.figBig}>{t.count}</p>
        </Node>
        <Arrow />
        <div className={styles.figCol}>
          <Node title={t.vacancy}>{t.vacancyBody}</Node>
          <Node title={t.air}>{t.airBody}</Node>
        </div>
      </div>
    </Frame>
  );
}

const seatingText = byLanguage(
  {
    caption: "店内と画面はイメージです",
    table: (n: number) => `${n}番`,
    left: (minutes: number) => `あと${minutes}分`,
    free: "空席",
    kiosk: "受付の端末",
    party: "2名様",
    to: "4番席へ",
    when: "約5分後にご案内",
    policy: "空席の割合に応じて、配席の方針を変える",
    efficiency: "効率：人数にちょうど合う席",
    comfort: "快適さ：広い席、隣を空ける",
    cloud: "お客さんの AWS の環境",
    alb: "入口",
    eventbridge: "定期実行",
    ecs: "予測・配席の API",
    lambda: "自動で学習し直す",
    documentdb: "設定・履歴",
    s3: "モデル・実績",
  },
  {
    en: {
      caption: "Store and screens are illustrative",
      table: (n: number) => `No. ${n}`,
      left: (minutes: number) => `${minutes} min left`,
      free: "Free",
      kiosk: "Reception terminal",
      party: "Party of 2",
      to: "To table 4",
      when: "Seated in about 5 minutes",
      policy: "Change the seating policy with the share of free seats",
      efficiency: "Efficiency: a table that fits the party exactly",
      comfort: "Comfort: a larger table, with the next one left free",
      cloud: "The client's AWS environment",
      alb: "Entry point",
      eventbridge: "Scheduled runs",
      ecs: "Prediction and seating API",
      lambda: "Automatic retraining",
      documentdb: "Settings and history",
      s3: "Models and records",
    },
  },
);

function Seating({ lang }: Props) {
  const t = seatingText[lang];
  const tables = [25, 12, null, 5, 40, 18];
  const next = 4;
  return (
    <Frame caption={t.caption}>
      <div className={styles.figRow}>
        <div className={styles.figCol}>
          <div className={styles.figSeat}>
            <ul className={styles.figTables}>
              {tables.map((minutes, i) => (
                <li key={i} className={i + 1 === next ? styles.figTableNext : minutes === null ? styles.figTableFree : undefined}>
                  <strong>{t.table(i + 1)}</strong>
                  {minutes === null ? t.free : t.left(minutes)}
                </li>
              ))}
            </ul>
            <div className={styles.figKiosk}>
              <p className={styles.figLabel}>{t.kiosk}</p>
              <p>{t.party}</p>
              <p className={styles.figBig}>{t.to}</p>
              <p className={styles.figNote}>{t.when}</p>
            </div>
          </div>
          <p className={styles.figLabel}>{t.policy}</p>
          <p className={styles.figScale}>
            <span>{t.efficiency}</span>
            <span className={styles.figScaleBar} aria-hidden="true" />
            <span>{t.comfort}</span>
          </p>
        </div>
        <Arrow />
        <div className={`${styles.figCol} ${styles.figCloud}`}>
          <p className={styles.figLabel}>{t.cloud}</p>
          <div className={styles.figArch}>
            <Node title="ALB" tone="line">
              {t.alb}
            </Node>
            <Node title="EventBridge" tone="line">
              {t.eventbridge}
            </Node>
            <Node title="ECS" tone="accent">
              {t.ecs}
            </Node>
            <Node title="Lambda" tone="accent">
              {t.lambda}
            </Node>
            <Node title="DocumentDB">{t.documentdb}</Node>
            <Node title="S3">{t.s3}</Node>
          </div>
        </div>
      </div>
    </Frame>
  );
}

type ShiftRow = [string, string, string[]];

const shiftText = byLanguage(
  {
    caption: "スタッフと勤務はイメージです",
    title: "欠員が出たときの組み直し",
    label: "欠員が出たときのシフトの組み直しの例",
    day: (d: number) => `${d}日`,
    rows: [
      ["スタッフA", "主・機材①②", ["会議", "主　勤務Y（機材①・2泊3日）", "✓ 主はBの代わりになれる"]],
      ["スタッフB", "主・機材①", ["欠員"]],
      ["スタッフC", "主・機材②", ["主　勤務X（②・1泊2日）", "✕ 機材①を担当できない", "会議"]],
      ["スタッフD", "副・機材①②", ["✕ 副は主の代わりになれない", "副　勤務Z"]],
      ["スタッフE", "副・機材①・経験が浅い", ["副　勤務Y", "✓ 経験のあるAと組む"]],
      ["スタッフF", "副・機材①②", ["副　勤務X", "✕ 週の勤務時間が上限に近い"]],
      ["待機の要員", "", ["できるだけ使わない"]],
    ] as ShiftRow[],
  },
  {
    en: {
      caption: "Staff and duties are illustrative",
      title: "Reworking shifts after an absence",
      label: "Example of reworking shifts after an absence",
      day: (d: number) => `Day ${d}`,
      rows: [
        ["Staff A", "Main · equipment ①②", ["Meeting", "Main: duty Y (equipment ①, 3 days, 2 nights)", "✓ A main can cover for B"]],
        ["Staff B", "Main · equipment ①", ["Absent"]],
        ["Staff C", "Main · equipment ②", ["Main: duty X (②, 2 days, 1 night)", "✕ Can't handle equipment ①", "Meeting"]],
        ["Staff D", "Sub · equipment ①②", ["✕ A sub can't cover for a main", "Sub: duty Z"]],
        ["Staff E", "Sub · equipment ① · less experienced", ["Sub: duty Y", "✓ Paired with experienced A"]],
        ["Staff F", "Sub · equipment ①②", ["Sub: duty X", "✕ Close to the weekly hours cap"]],
        ["Standby staff", "", ["Use as little as possible"]],
      ],
    },
  },
);

type CellKind = "main" | "sub" | "swap" | "meet" | "gap" | "ok" | "ng" | "idle";

const shiftKind: Record<CellKind, string> = {
  main: styles.figShiftMain,
  sub: styles.figShiftSub,
  swap: styles.figShiftSwap,
  meet: styles.figShiftMeet,
  gap: styles.figShiftGap,
  ok: styles.figShiftOk,
  ng: styles.figShiftNg,
  idle: styles.figShiftIdle,
};

const shiftCells: [number, number, CellKind][][] = [
  [[1, 1, "meet"], [3, 3, "swap"], [6, 2, "ok"]],
  [[3, 3, "gap"]],
  [[1, 2, "main"], [3, 3, "ng"], [6, 1, "meet"]],
  [[2, 4, "ng"], [6, 2, "sub"]],
  [[3, 3, "sub"], [6, 2, "ok"]],
  [[1, 2, "sub"], [3, 3, "ng"]],
  [[3, 3, "idle"]],
];

function ShiftOptimization({ lang }: Props) {
  const t = shiftText[lang];
  return (
    <Frame caption={t.caption}>
      <p className={styles.figLabel}>{t.title}</p>
      <div className={styles.figScroll} tabIndex={0} role="region" aria-label={t.label}>
        <div className={styles.figShift} role="table" aria-label={t.label}>
          <div className={`${styles.figShiftRow} ${styles.figShiftHead}`} role="row">
            <span role="columnheader" />
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <span key={d} role="columnheader">
                {t.day(d)}
              </span>
            ))}
          </div>
          {t.rows.map(([name, skill, texts], row) => (
            <div key={name} className={styles.figShiftRow} role="row">
              <span role="rowheader" className={styles.figShiftName}>
                {name}
                {skill ? <small>{skill}</small> : null}
              </span>
              {shiftCells[row].map(([start, span, kind], i) => (
                <span
                  key={start}
                  role="cell"
                  className={cx(styles.figShiftCell, shiftKind[kind])}
                  style={{ gridColumn: `${start + 1} / span ${span}` }}
                >
                  {texts[i]}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

const readingText = byLanguage(
  {
    caption: "帳票と値はイメージです",
    paperLabel: "帳票の画像の例",
    paper: ["請求書", "株式会社サンプル商事 御中", "請求日 2026/10/31", "合計金額 ¥128,700", "作業費A　1　90,000", "作業費B　3　27,000", "支払期限 2026/11/30"],
    ocr: "文字とその位置を、確信度を付けて読む",
    parallel: "並行して読む",
    ai: "生成 AI",
    aiBody: "どこに何の項目があるかを読む",
    merge: "突合",
    mergeBody: "独自のアルゴリズムで照らし合わせ、値を確定する",
    fields: "取り出した項目",
    rows: [
      ["請求元", "サンプル商事"],
      ["請求日", "2026-10-31"],
      ["合計", "128,700"],
      ["支払期限", "2026-11-30"],
    ],
    team: "PM と、外国籍の開発者3名のチームで開発",
  },
  {
    en: {
      caption: "Forms and values are illustrative",
      paperLabel: "Example of a form image",
      paper: ["Invoice", "To: Sample Trading Co., Ltd.", "Date 2026/10/31", "Total ¥128,700", "Labor A　1　90,000", "Labor B　3　27,000", "Due 2026/11/30"],
      ocr: "Reads characters and their positions, with confidence scores",
      parallel: "Read in parallel",
      ai: "Generative AI",
      aiBody: "Reads which field is where",
      merge: "Reconcile",
      mergeBody: "Cross-checks with a custom algorithm and settles the values",
      fields: "Extracted fields",
      rows: [
        ["Issuer", "Sample Trading"],
        ["Date", "2026-10-31"],
        ["Total", "128,700"],
        ["Due", "2026-11-30"],
      ],
      team: "Developed by a PM and a team of three developers of other nationalities",
    },
  },
);

function DocumentReading({ lang }: Props) {
  const t = readingText[lang];
  const [heading, to, date, total, ...lines] = t.paper;
  return (
    <Frame caption={t.caption}>
      <div className={styles.figRow}>
        <div className={styles.figPaper} aria-label={t.paperLabel}>
          <p className={styles.figPaperH}>{heading}</p>
          <p>{to}</p>
          <p className={styles.figPaperR}>{date}</p>
          <p className={styles.figPaperTotal}>{total}</p>
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <Arrow />
        <div className={styles.figCol}>
          <Node title="OCR" icon={<ScanIcon size={20} />}>
            {t.ocr}
          </Node>
          <p className={styles.figParallel}>{t.parallel}</p>
          <Node title={t.ai} icon={<AreaIcon area="generative-ai" size={20} />} tone="accent">
            {t.aiBody}
          </Node>
        </div>
        <Arrow />
        <Node title={t.merge} icon={<MergeIcon size={20} />} tone="line">
          {t.mergeBody}
        </Node>
        <Arrow />
        <table className={styles.figTable}>
          <caption>{t.fields}</caption>
          <tbody>
            {t.rows.map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.figTeam}>
        <span className={styles.figTeamIcons} aria-hidden="true">
          <span className={styles.figTeamLead}>
            <PersonIcon size={22} />
          </span>
          <PersonIcon size={22} />
          <PersonIcon size={22} />
          <PersonIcon size={22} />
        </span>
        <p>{t.team}</p>
      </div>
    </Frame>
  );
}

const chatText = byLanguage(
  {
    caption: "画面と回答はイメージです",
    bot: "社内向けのチャットボット",
    question: "出張の日当はいくらですか？",
    answer: "国内出張の日当は、旅費規程の第12条により、1日あたり○○円です。",
    source: "出典：旅費規程.pdf（4ページ）",
    input: "質問を入力",
    how: "回答の仕組み（RAG）と構成",
    ask: "質問",
    ui: "Next.js（画面）",
    search: "関連する文書を探す",
    generate: "回答を生成する",
    index: "↑ 索引",
    ingest: "文書の取り込み（索引を作る）",
    documents: "社内文書",
    batch: "取り込みのバッチ",
    vectorize: "Python（ベクトル化）",
    dashboard: "ダッシュボード",
    stack: "Django＋MySQL",
  },
  {
    en: {
      caption: "Screen and answer are illustrative",
      bot: "Internal chatbot",
      question: "What is the daily allowance for business trips?",
      answer: "Under Article 12 of the travel expense rules, the daily allowance for domestic trips is ○○ yen per day.",
      source: "Source: Travel expense rules.pdf (page 4)",
      input: "Ask a question",
      how: "How answers are made (RAG) and the architecture",
      ask: "Question",
      ui: "Next.js (UI)",
      search: "Find related documents",
      generate: "Generate the answer",
      index: "↑ Index",
      ingest: "Ingest documents (build the index)",
      documents: "Internal documents",
      batch: "Ingestion batch",
      vectorize: "Python (vectorization)",
      dashboard: "Dashboard",
      stack: "Django + MySQL",
    },
  },
);

function GenerativeAi({ lang }: Props) {
  const t = chatText[lang];
  return (
    <Frame caption={t.caption}>
      <div className={styles.figRow}>
        <Mock title={t.bot}>
          <p className={styles.figChatQ}>{t.question}</p>
          <div className={styles.figChatA}>
            <p>{t.answer}</p>
            <p className={styles.figChatSrc}>{t.source}</p>
          </div>
          <p className={styles.figChatInput}>{t.input}</p>
        </Mock>
        <Arrow />
        <div className={`${styles.figCol} ${styles.figGrow}`}>
          <p className={styles.figLabel}>{t.how}</p>
          <div className={styles.figRag}>
            <Node title={t.ask}>{t.ui}</Node>
            <Arrow />
            <Node title={t.search}>Azure AI Search</Node>
            <Arrow />
            <Node title={t.generate} icon={<AreaIcon area="generative-ai" size={20} />} tone="accent">
              Azure OpenAI
            </Node>
          </div>
          <p className={styles.figUp}>
            <span className={styles.figUpWide}>{t.index}</span>
            <span className={styles.figUpNarrow}>{t.ingest}</span>
          </p>
          <div className={styles.figRag}>
            <Node title={t.documents}>Azure Blob Storage</Node>
            <Arrow />
            <Node title={t.batch}>{t.vectorize}</Node>
            <span className={styles.figGap} aria-hidden="true" />
            <Node title={t.dashboard} tone="line">
              {t.stack}
            </Node>
          </div>
        </div>
      </div>
    </Frame>
  );
}

const platformText = byLanguage(
  {
    caption: "データの流れはイメージです",
    roadmap: ["ロードマップ策定", "As-Is／To-Be の整理", "データ基盤の構築", "分析・生成 AI の活用"],
    sources: ["Excel・CSV", "業務システム", "申請・帳票", "部署ごとのファイル"],
    platform: "データ基盤",
    steps: ["収集", "整形・クレンジング", "統合"],
    collected: "集めたデータ",
    collectedBody: "1か所に集める（BigQuery）",
    analysis: "分析・可視化",
    ai: "生成 AI の活用",
    aiBody: "Gemini。問い合わせ・要約・報告書づくり",
  },
  {
    en: {
      caption: "The data flow is illustrative",
      roadmap: ["Roadmap", "As-Is / To-Be", "Building the data platform", "Analysis and generative AI"],
      sources: ["Excel and CSV", "Business systems", "Applications and forms", "Department files"],
      platform: "Data platform",
      steps: ["Collect", "Shape and clean", "Integrate"],
      collected: "Collected data",
      collectedBody: "Gathered in one place (BigQuery)",
      analysis: "Analysis and visualization",
      ai: "Using generative AI",
      aiBody: "Gemini, for inquiries, summaries and reports",
    },
  },
);

function DataPlatform({ lang }: Props) {
  const t = platformText[lang];
  return (
    <Frame caption={t.caption}>
      <ol className={styles.figRoadmap}>
        {t.roadmap.map((r, i) => (
          <li key={r} className={i < 2 ? styles.done : i === 2 ? styles.now : undefined}>
            {r}
          </li>
        ))}
      </ol>
      <div className={styles.figRow}>
        <ul className={`${styles.figCol} ${styles.figSources}`}>
          {t.sources.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <Arrow />
        <div className={styles.figPlatform}>
          <p className={styles.figLabel}>{t.platform}</p>
          <div className={`${styles.figRow} ${styles.figRowTight}`}>
            <ol className={styles.figStepsMini}>
              {t.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <Arrow />
            <Node title={t.collected} icon={<AreaIcon area="forecasting" size={20} />} tone="accent">
              {t.collectedBody}
            </Node>
          </div>
        </div>
        <Arrow />
        <div className={styles.figCol}>
          <Node title={t.analysis}>
            Power BI
            <span className={styles.figMinibars} aria-hidden="true">
              <span style={{ height: 14 }} />
              <span style={{ height: 24 }} />
              <span style={{ height: 10 }} />
              <span style={{ height: 19 }} />
            </span>
          </Node>
          <Node title={t.ai} icon={<AreaIcon area="generative-ai" size={20} />} tone="line">
            {t.aiBody}
          </Node>
        </div>
      </div>
    </Frame>
  );
}

const hontabiText = byLanguage(
  {
    caption: "画面は実際のアプリです",
    flow: ["方針・承認・出荷の判断（私）", "実装とテスト（AI エージェント）", "lint・テスト・CI", "Vercel で公開"],
    development: "開発（1人＋AI）",
    libraryAlt: "ほんたびの画面。参加者が読みたい本の一覧",
    library: "読みたい本と読んだ本を、みんなで見られる",
    mapAlt: "ほんたびの画面。会で使う書店やカフェの地図",
    map: "会で使う書店やカフェを、地図で探せる",
    members: "参加者",
    membersBody: "申込み・本の記録・地図",
    organizers: "運営",
    organizersBody: "受付・開催レポート・返信待ちの判断",
    photoAlt: "本と旅人の読書会の参加者が、本を手に集まった写真",
    photo: "アプリが回している読書会「本と旅人」",
  },
  {
    en: {
      caption: "Screens are from the actual app",
      flow: ["Direction, approval and ship decisions (me)", "Implementation and tests (AI agents)", "Lint, tests and CI", "Published on Vercel"],
      development: "Development (one person + AI)",
      libraryAlt: "Hontabi screen: the list of books members want to read",
      library: "Everyone can see the books members want to read and have read",
      mapAlt: "Hontabi screen: a map of the bookstores and cafes the club uses",
      map: "Find the bookstores and cafes the club uses on a map",
      members: "Members",
      membersBody: "Sign-ups, book records, map",
      organizers: "Organizers",
      organizersBody: "Check-in, event reports, deciding on pending replies",
      photoAlt: "Members of the Hon to Tabibito book club gathered with books in hand",
      photo: "Hon to Tabibito, the book club the app runs",
    },
  },
);

function Hontabi({ lang }: Props) {
  const t = hontabiText[lang];
  return (
    <Frame caption={t.caption}>
      <div className={styles.figRow}>
        <div className={styles.figCol}>
          <p className={styles.figLabel}>{t.development}</p>
          <ol className={styles.figSteps}>
            {t.flow.map((step, i) => (
              <li key={step}>
                {step}
                {i < t.flow.length - 1 ? <Arrow dir="down" /> : null}
              </li>
            ))}
          </ol>
        </div>
        <Arrow />
        <div className={styles.figShots}>
          <figure className={styles.screen}>
            <Image src={library} alt={t.libraryAlt} sizes="(max-width: 1055px) 40vw, 200px" />
            <figcaption>{t.library}</figcaption>
          </figure>
          <figure className={styles.screen}>
            <Image src={map} alt={t.mapAlt} sizes="(max-width: 1055px) 40vw, 200px" />
            <figcaption>{t.map}</figcaption>
          </figure>
        </div>
        <Arrow />
        <div className={styles.figCol}>
          <Node title={t.members}>{t.membersBody}</Node>
          <Node title={t.organizers}>{t.organizersBody}</Node>
        </div>
      </div>
      <figure className={`${styles.photo} ${ui.photo}`}>
        <Image src={gathering} alt={t.photoAlt} sizes="(max-width: 1055px) 100vw, 640px" />
        <figcaption>{t.photo}</figcaption>
      </figure>
    </Frame>
  );
}

const figures: Record<Slug, (props: Props) => ReactNode> = {
  "demand-forecasting": DemandForecasting,
  "order-recommendation": OrderRecommendation,
  "document-analysis": DocumentAnalysis,
  occupancy: Occupancy,
  seating: Seating,
  "shift-optimization": ShiftOptimization,
  "document-reading": DocumentReading,
  "generative-ai": GenerativeAi,
  "data-platform": DataPlatform,
  hontabi: Hontabi,
};

export function CaseFigure({ slug, lang }: { slug: Slug; lang: Language }) {
  const Figure = figures[slug];
  return <Figure lang={lang} />;
}
