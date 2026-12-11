import Image from "next/image";
import type { ReactNode } from "react";
import library from "@/public/images/hontabi/library.png";
import map from "@/public/images/hontabi/map.png";
import gathering from "@/public/images/hontabi/gathering.jpg";
import { AreaIcon, MergeIcon, PersonIcon, ScanIcon } from "./icons";

// 事例の詳細のページの概念図（docs/decisions/0043）。経歴書の図を、このサイトの見た目で描き直したもの。
// 帳票・画面・数値は説明用のイメージで、お客さんの実物ではない。お客さんを推し量れる例（商品名など）は出さない。
// 実物の画面と写真は、ほんたびだけ

function Arrow({ dir = "right" }: { dir?: "right" | "down" }) {
  return <span className={`fig-arrow fig-arrow-${dir}`} aria-hidden="true" />;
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
    <div className={`fig-node fig-node-${tone}`}>
      <p className="fig-node-h">
        {icon}
        {title}
      </p>
      {children ? <div className="fig-node-b">{children}</div> : null}
    </div>
  );
}

// 画面のイメージ。上に窓の帯と題
function Mock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="fig-mock">
      <p className="fig-mock-bar">
        <span aria-hidden="true" />
        {title}（イメージ）
      </p>
      <div className="fig-mock-b">{children}</div>
    </div>
  );
}

function Frame({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="fig">
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// 実績（灰色）と予測（青）の折れ線
function LineChart({ actual, forecast, label }: { actual: number[]; forecast: number[]; label: string }) {
  const all = [...actual, ...forecast];
  const max = Math.max(...all) * 1.1;
  const w = 280;
  const h = 120;
  const step = w / (all.length - 1);
  const y = (v: number) => h - (v / max) * h;
  const pts = (vs: number[], offset: number) => vs.map((v, i) => `${(i + offset) * step},${y(v)}`).join(" ");
  return (
    <svg className="fig-chart" viewBox={`-4 -4 ${w + 8} ${h + 8}`} role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <line key={r} x1="0" x2={w} y1={h * r} y2={h * r} className="fig-chart-grid" />
      ))}
      <polyline points={pts(actual, 0)} className="fig-chart-actual" />
      <polyline points={pts([actual[actual.length - 1], ...forecast], actual.length - 1)} className="fig-chart-forecast" />
    </svg>
  );
}

function Legend() {
  return (
    <p className="fig-legend">
      <span className="fig-legend-actual">実績</span>
      <span className="fig-legend-forecast">予測</span>
    </p>
  );
}

function DemandForecasting() {
  const features = ["店舗", "商品・カテゴリ", "曜日・祝日", "天気・気温", "新商品", "イベント・販促", "欠品"];
  return (
    <Frame caption="画面と数値は、説明用のイメージです">
      <div className="fig-row">
        <div className="fig-col">
          <p className="fig-label">使った情報</p>
          <ul className="fig-tags">
            {features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <Arrow />
        <Node title="需要予測のモデル" icon={<AreaIcon area="需要予測" size={20} />} tone="accent">
          店舗×商品×日ごとに予測
        </Node>
        <Arrow />
        <Mock title="予測のダッシュボード">
          <p className="fig-mock-h">店舗A ／ 商品A</p>
          <Legend />
          <LineChart
            label="商品Aの売上の実績と予測の折れ線"
            actual={[42, 38, 40, 45, 52, 70, 64, 41, 39, 43]}
            forecast={[47, 55, 74, 66]}
          />
          <div className="fig-kv">
            <p>
              明日の予測<strong>55個</strong>
            </p>
            <p className="fig-kv-warn">
              誤差の要因<strong>イベントの日</strong>
            </p>
          </div>
        </Mock>
      </div>
    </Frame>
  );
}

function OrderRecommendation() {
  const orders = [
    ["商品A", 48],
    ["商品B", 22],
    ["商品C", 15],
    ["商品D", 30],
    ["商品E", 18],
  ] as const;
  return (
    <Frame caption="画面と数値は、説明用のイメージです">
      <div className="fig-row">
        <Mock title="毎日の需要予測">
          <p className="fig-mock-h">店舗A ／ 商品A</p>
          <Legend />
          <LineChart
            label="商品Aの需要の実績と予測の折れ線"
            actual={[58, 54, 56, 53, 60, 36, 32, 57, 55, 52, 55]}
            forecast={[61, 38, 34]}
          />
          <p className="fig-note">店舗×商品×日ごとに予測</p>
        </Mock>
        <Arrow />
        <div className="fig-col fig-calc">
          <p className="fig-label">発注量の計算</p>
          <p>
            予測の需要<strong>55個</strong>
          </p>
          <p>
            − 在庫<strong>12個</strong>
          </p>
          <p>
            ＋ 安全在庫<strong>5個</strong>
          </p>
          <p className="fig-calc-total">
            ＝ 発注の推奨<strong>48個</strong>
          </p>
        </div>
        <Arrow />
        <Mock title="発注の画面">
          <table className="fig-table fig-table-plain">
            <thead>
              <tr>
                <th scope="col">商品</th>
                <th scope="col">推奨</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(([name, n], i) => (
                <tr key={name} className={i === 0 ? "fig-row-on" : undefined}>
                  <td>{name}</td>
                  <td>{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="fig-button">発注を確定</p>
        </Mock>
      </div>
    </Frame>
  );
}

function DocumentAnalysis() {
  const categories = [
    ["配送・物流", 100],
    ["料金・請求", 74],
    ["手続き", 56],
    ["システム障害", 40],
    ["その他", 22],
  ] as const;
  return (
    <Frame caption="画面と数値は、説明用のイメージです">
      <div className="fig-row">
        <div className="fig-col fig-docs">
          <span className="fig-pages" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <p className="fig-label">大量の文書</p>
          <p className="fig-note">社内文書・報告書・Web など</p>
        </div>
        <Arrow />
        <Node title="取り込み・自動で分類" icon={<AreaIcon area="自然言語処理" size={20} />} tone="accent">
          正解データなしで、似た文書をまとめる
        </Node>
        <Arrow />
        <Mock title="検索・分析の画面">
          <p className="fig-search">例：遅延</p>
          <div className="fig-split">
            <div>
              <p className="fig-label">分類</p>
              <ul className="fig-bars">
                {categories.map(([name, v]) => (
                  <li key={name}>
                    <span>{name}</span>
                    <span className="fig-bar" style={{ width: `${v * 0.6}px` }} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="fig-label">似た文書のまとまり</p>
              <svg className="fig-bubbles" viewBox="0 0 160 110" role="img" aria-label="トピックAからEのまとまりの大きさ">
                <circle cx="48" cy="42" r="34" className="fig-bubble-main" />
                <text x="48" y="46">トピックA</text>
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
          <p className="fig-label">共起語</p>
          <p className="fig-cooc">
            <span>配送</span>
            <span>再配達</span>
            <strong>遅延</strong>
            <span>天候</span>
            <span>問い合わせ</span>
          </p>
        </Mock>
      </div>
    </Frame>
  );
}

function Occupancy() {
  // 人の位置と確信度。部屋の見取り図に描く
  const people = [
    [30, 70, 0.95],
    [84, 92, 0.98],
    [138, 58, 0.91],
    [192, 76, 0.88],
    [244, 62, 0.62],
  ] as const;
  return (
    <Frame caption="部屋と検出の結果は、説明用のイメージです。実際の映像は残さず、人数だけを使います">
      <div className="fig-row">
        <div className="fig-room">
          <svg viewBox="0 0 280 160" role="img" aria-label="カメラの映像から、部屋の中の5人を検出した図">
            <rect x="1" y="1" width="278" height="158" className="fig-room-wall" />
            <rect x="20" y="118" width="90" height="26" className="fig-room-desk" />
            <rect x="170" y="112" width="90" height="32" className="fig-room-desk" />
            {people.map(([x, y, p]) => (
              <g key={x}>
                <circle cx={x} cy={y} r="7" className="fig-room-person" />
                <path d={`M${x - 11} ${y + 30} q11 -22 22 0`} className="fig-room-person" />
                <rect x={x - 16} y={y - 12} width="32" height="46" className="fig-room-box" />
                <rect x={x - 16} y={y - 24} width="48" height="12" className="fig-room-tag" />
                <text x={x - 13} y={y - 15}>
                  person {p.toFixed(2)}
                </text>
              </g>
            ))}
          </svg>
          <p className="fig-note">設置済みのカメラの映像から、人を検出する</p>
        </div>
        <Arrow />
        <Node title="執務室A" icon={<AreaIcon area="画像認識" size={20} />} tone="accent">
          <p className="fig-big">在室 5人</p>
        </Node>
        <Arrow />
        <div className="fig-col">
          <Node title="空室状況の表示">会議室や執務室の空きを見られる</Node>
          <Node title="空調の制御">人のいない部屋の空調を止める</Node>
        </div>
      </div>
    </Frame>
  );
}

function Seating() {
  const tables = [
    ["1番", "あと25分"],
    ["2番", "あと12分"],
    ["3番", "空席"],
    ["4番", "あと5分"],
    ["5番", "あと40分"],
    ["6番", "あと18分"],
  ] as const;
  return (
    <Frame caption="店内と画面は、説明用のイメージです">
      <div className="fig-row">
        <div className="fig-col">
          <p className="fig-label">店内のイメージ</p>
          <div className="fig-seat">
            <ul className="fig-tables">
              {tables.map(([n, t]) => (
                <li key={n} className={n === "4番" ? "fig-table-next" : t === "空席" ? "fig-table-free" : undefined}>
                  <strong>{n}</strong>
                  {t}
                </li>
              ))}
            </ul>
            <div className="fig-kiosk">
              <p className="fig-label">受付の端末</p>
              <p>2名様</p>
              <p className="fig-big">4番席へ</p>
              <p className="fig-note">約5分後にご案内</p>
            </div>
          </div>
          <p className="fig-label">空席の割合に応じて、配席の方針を変える</p>
          <p className="fig-scale">
            <span>効率：人数にちょうど合う席</span>
            <span className="fig-scale-bar" aria-hidden="true" />
            <span>快適さ：広い席、隣を空ける</span>
          </p>
        </div>
        <Arrow />
        <div className="fig-col fig-cloud">
          <p className="fig-label">お客さんの AWS の環境</p>
          <div className="fig-arch">
            <Node title="ALB" tone="line">
              入口
            </Node>
            <Node title="EventBridge" tone="line">
              定期実行
            </Node>
            <Node title="ECS" tone="accent">
              予測・配席の API
            </Node>
            <Node title="Lambda" tone="accent">
              自動で学習し直す
            </Node>
            <Node title="DocumentDB">設定・履歴</Node>
            <Node title="S3">モデル・実績</Node>
          </div>
          <p className="fig-note">受付の端末 → ALB → ECS、EventBridge → Lambda → S3</p>
        </div>
      </div>
    </Frame>
  );
}

function ShiftOptimization() {
  // 1〜7日のシフト。[開始日, 日数, 中身, 種類]
  type Cell = [number, number, string, "main" | "sub" | "swap" | "meet" | "gap" | "ok" | "ng" | "idle"];
  const rows: [string, string, Cell[]][] = [
    ["スタッフA", "主・機材①②", [[1, 1, "会議", "meet"], [3, 3, "主　勤務Y（機材①・2泊3日）", "swap"], [6, 2, "✓ 主はBの代わりになれる", "ok"]]],
    ["スタッフB", "主・機材①", [[3, 3, "欠員", "gap"]]],
    ["スタッフC", "主・機材②", [[1, 2, "主　勤務X（②・1泊2日）", "main"], [3, 3, "✕ 機材①を担当できない", "ng"], [6, 1, "会議", "meet"]]],
    ["スタッフD", "副・機材①②", [[2, 4, "✕ 副は主の代わりになれない", "ng"], [6, 2, "副　勤務Z", "sub"]]],
    ["スタッフE", "副・機材①・経験が浅い", [[3, 3, "副　勤務Y", "sub"], [6, 2, "✓ 経験のあるAと組む", "ok"]]],
    ["スタッフF", "副・機材①②", [[1, 2, "副　勤務X", "sub"], [3, 3, "✕ 週の勤務時間が上限に近い", "ng"]]],
    ["待機の要員", "", [[3, 3, "できるだけ使わない", "idle"]]],
  ];
  return (
    <Frame caption="スタッフと勤務は、説明用のイメージです。濃い青は、欠員の代わり（Bの勤務をAが担当）">
      <p className="fig-label">欠員が出たときの組み直し</p>
      <div className="fig-scroll">
        <div className="fig-shift" role="table" aria-label="欠員が出たときのシフトの組み直しの例">
          <div className="fig-shift-row fig-shift-head" role="row">
            <span role="columnheader" />
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <span key={d} role="columnheader">
                {d}日
              </span>
            ))}
          </div>
          {rows.map(([name, skill, cells]) => (
            <div key={name} className="fig-shift-row" role="row">
              <span role="rowheader" className="fig-shift-name">
                {name}
                {skill ? <small>{skill}</small> : null}
              </span>
              {cells.map(([start, span, text, kind]) => (
                <span
                  key={start}
                  role="cell"
                  className={`fig-shift-cell fig-shift-${kind}`}
                  style={{ gridColumn: `${start + 1} / span ${span}` }}
                >
                  {text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

function DocumentReading() {
  return (
    <Frame caption="帳票と値は、説明用のイメージです">
      <div className="fig-row">
        <div className="fig-paper" aria-label="帳票の画像の例">
          <p className="fig-paper-h">請求書</p>
          <p>株式会社サンプル商事 御中</p>
          <p className="fig-paper-r">請求日 2026/10/31</p>
          <p className="fig-paper-total">合計金額 ¥128,700</p>
          <p>作業費A　1　90,000</p>
          <p>作業費B　3　27,000</p>
          <p>支払期限 2026/11/30</p>
        </div>
        <Arrow />
        <div className="fig-col">
          <Node title="OCR" icon={<ScanIcon size={20} />}>
            文字とその位置を、確信度を付けて読む
          </Node>
          <p className="fig-parallel">並行して読む</p>
          <Node title="生成 AI" icon={<AreaIcon area="生成 AI" size={20} />} tone="accent">
            どこに何の項目があるかを読む
          </Node>
        </div>
        <Arrow />
        <Node title="突合" icon={<MergeIcon size={20} />} tone="line">
          独自のアルゴリズムで照らし合わせ、値を確定する
        </Node>
        <Arrow />
        <table className="fig-table">
          <caption>取り出した項目</caption>
          <tbody>
            {[
              ["請求元", "サンプル商事"],
              ["請求日", "2026-10-31"],
              ["合計", "128,700"],
              ["支払期限", "2026-11-30"],
            ].map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="fig-team">
        <span className="fig-team-icons" aria-hidden="true">
          <span className="fig-team-lead">
            <PersonIcon size={22} />
          </span>
          <PersonIcon size={22} />
          <PersonIcon size={22} />
          <PersonIcon size={22} />
        </span>
        <p>PM と、外国籍のエンジニア3名のチームで開発</p>
      </div>
    </Frame>
  );
}

function GenerativeAi() {
  return (
    <Frame caption="画面と回答は、説明用のイメージです">
      <div className="fig-row">
        <Mock title="社内向けのチャットボット">
          <p className="fig-chat-q">出張の日当はいくらですか？</p>
          <div className="fig-chat-a">
            <p>国内出張の日当は、旅費規程の第12条により、1日あたり○○円です。</p>
            <p className="fig-chat-src">出典：旅費規程.pdf（4ページ）</p>
          </div>
          <p className="fig-chat-input">質問を入力</p>
        </Mock>
        <Arrow />
        <div className="fig-col fig-grow">
          <p className="fig-label">回答の仕組み（RAG）と構成</p>
          <div className="fig-rag">
            <Node title="質問">Next.js（画面）</Node>
            <Arrow />
            <Node title="関連する文書を探す">Azure AI Search</Node>
            <Arrow />
            <Node title="回答を生成する" icon={<AreaIcon area="生成 AI" size={20} />} tone="accent">
              Azure OpenAI
            </Node>
          </div>
          <p className="fig-up">
            <span className="fig-up-wide">↑ 索引</span>
            <span className="fig-up-narrow">文書の取り込み（索引を作る）</span>
          </p>
          <div className="fig-rag">
            <Node title="社内文書">Azure Blob Storage</Node>
            <Arrow />
            <Node title="取り込みのバッチ">Python（ベクトル化）</Node>
            <span className="fig-gap" aria-hidden="true" />
            <Node title="ダッシュボード" tone="line">
              Django＋MySQL
            </Node>
          </div>
          <p className="fig-note fig-shield">社内のセキュリティ審査に対応し、社員が安全に使える形で提供</p>
        </div>
      </div>
    </Frame>
  );
}

function DataPlatform() {
  const roadmap = ["ロードマップ策定", "As-Is／To-Be の整理", "データ基盤の構築", "分析・生成 AI の活用"];
  const sources = ["Excel・CSV", "業務システム", "申請・帳票", "部署ごとのファイル"];
  return (
    <Frame caption="データの流れは、説明用のイメージです">
      <ol className="fig-roadmap">
        {roadmap.map((r, i) => (
          <li key={r} className={i < 2 ? "done" : i === 2 ? "now" : undefined}>
            {r}
          </li>
        ))}
      </ol>
      <div className="fig-row">
        <ul className="fig-col fig-sources">
          {sources.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <Arrow />
        <div className="fig-platform">
          <p className="fig-label">データ基盤</p>
          <div className="fig-row fig-row-tight">
            <ol className="fig-steps-mini">
              <li>収集</li>
              <li>整形・クレンジング</li>
              <li>統合</li>
            </ol>
            <Arrow />
            <Node title="集めたデータ" icon={<AreaIcon area="需要予測" size={20} />} tone="accent">
              1か所に集める（BigQuery）
            </Node>
          </div>
        </div>
        <Arrow />
        <div className="fig-col">
          <Node title="分析・可視化">
            Power BI
            <span className="fig-minibars" aria-hidden="true">
              <span style={{ height: 14 }} />
              <span style={{ height: 24 }} />
              <span style={{ height: 10 }} />
              <span style={{ height: 19 }} />
            </span>
          </Node>
          <Node title="生成 AI の活用" icon={<AreaIcon area="生成 AI" size={20} />} tone="line">
            Gemini。問い合わせ・要約・報告書づくり
          </Node>
        </div>
      </div>
    </Frame>
  );
}

function Hontabi() {
  const flow = ["方針・承認・出荷の判断（私）", "実装とテスト（AI エージェント）", "lint・テスト・CI", "Vercel で公開"];
  return (
    <Frame caption="画面は実際のアプリです">
      <div className="fig-row">
        <div className="fig-col">
          <p className="fig-label">開発（1人＋AI）</p>
          <ol className="fig-steps">
            {flow.map((step, i) => (
              <li key={step}>
                {step}
                {i < flow.length - 1 ? <Arrow dir="down" /> : null}
              </li>
            ))}
          </ol>
        </div>
        <Arrow />
        <div className="fig-shots">
          <figure className="screen">
            <Image src={library} alt="ほんたびの画面。参加者が読みたい本の一覧" sizes="(max-width: 860px) 40vw, 200px" />
            <figcaption>読みたい本と読んだ本を、みんなで見られる</figcaption>
          </figure>
          <figure className="screen">
            <Image src={map} alt="ほんたびの画面。会で使う書店やカフェの地図" sizes="(max-width: 860px) 40vw, 200px" />
            <figcaption>会で使う書店やカフェを、地図で探せる</figcaption>
          </figure>
        </div>
        <Arrow />
        <div className="fig-col">
          <Node title="参加者">申込み・本の記録・地図</Node>
          <Node title="運営">受付・開催レポート・返信待ちの判断</Node>
        </div>
      </div>
      <figure className="photo">
        <Image src={gathering} alt="本と旅人の読書会の参加者が、本を手に集まった写真" sizes="(max-width: 860px) 100vw, 640px" />
        <figcaption>アプリが回している読書会「本と旅人」</figcaption>
      </figure>
    </Frame>
  );
}

const figures: Record<string, () => ReactNode> = {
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

export function CaseFigure({ slug }: { slug: string }) {
  const Figure = figures[slug];
  return Figure ? <Figure /> : null;
}
