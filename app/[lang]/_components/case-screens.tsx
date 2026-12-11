import type { ReactNode } from "react";

// 事例のカードの画のうち、写真の代わりに、その仕事の画面や帳票そのものを描いたもの（docs/decisions/0064）。
// 960×540 で描き、カードの幅に合わせて縮む。画面と数値は説明用のイメージで、お客さんの実物ではない

const ink = "#1b1f24";
const muted = "#7a828c";
const line = "#e3e6ea";
const soft = "#eef3f9";
const accent = "#1f4f8f";
const warn = "#b33a3a";

function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <svg className="case-screen" viewBox="0 0 960 540" role="img" aria-label={title}>
      <rect width="960" height="540" fill="#dfe3e8" />
      {children}
    </svg>
  );
}

// アプリの窓。上に濃い帯と題
function Window({ x, y, w, h, title, sub }: { x: number; y: number; w: number; h: number; title: string; sub?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#fff" stroke={line} />
      <rect x={x} y={y} width={w} height="52" fill={accent} />
      <text x={x + 24} y={y + 33} fill="#fff" fontSize="19" fontWeight="600">
        {title}
      </text>
      {sub ? (
        <text x={x + w - 24} y={y + 33} fill="#dbe5f2" fontSize="15" textAnchor="end">
          {sub}
        </text>
      ) : null}
    </g>
  );
}

function Order() {
  const rows = [
    ["牛乳 1L", 12, 55, 48],
    ["食パン 6枚", 8, 31, 27],
    ["卵 10個", 20, 42, 26],
    ["バナナ", 5, 24, 22],
    ["ヨーグルト", 14, 30, 19],
    ["豆腐", 9, 26, 20],
  ] as const;
  const cols = [56, 330, 470, 610, 760];
  return (
    <Screen title="発注システムの画面">
      <Window x={32} y={28} w={896} h={484} title="発注" sub="店舗A　12月11日（木）" />
      {["商品", "在庫", "予測", "推奨", "発注数"].map((h, i) => (
        <text key={h} x={cols[i]} y={116} fill={muted} fontSize="15">
          {h}
        </text>
      ))}
      <rect x={594} y={94} width={120} height={356} fill={soft} />
      {rows.map(([name, stock, forecast, rec], i) => {
        const y = 156 + i * 50;
        return (
          <g key={name}>
            <line x1={56} x2={904} y1={y + 18} y2={y + 18} stroke={line} />
            <text x={cols[0]} y={y} fill={ink} fontSize="18">
              {name}
            </text>
            <text x={cols[1]} y={y} fill={ink} fontSize="18">
              {stock}
            </text>
            <text x={cols[2]} y={y} fill={ink} fontSize="18">
              {forecast}
            </text>
            <text x={cols[3]} y={y} fill={accent} fontSize="20" fontWeight="700">
              {rec}
            </text>
            <rect x={cols[4]} y={y - 24} width={110} height={34} fill="#fff" stroke={i === 0 ? accent : "#c9ced5"} strokeWidth={i === 0 ? 2 : 1} />
            <text x={cols[4] + 96} y={y} fill={ink} fontSize="18" textAnchor="end">
              {rec}
            </text>
          </g>
        );
      })}
      <rect x={714} y={456} width={190} height={40} fill={accent} />
      <text x={809} y={482} fill="#fff" fontSize="17" textAnchor="middle">
        発注を確定
      </text>
    </Screen>
  );
}

function TextData() {
  const docs = [
    ["配送の遅延についてのお問い合わせ", "予定日を過ぎても荷物が届かず、遅延の理由と…"],
    ["再配達の依頼が届かない", "不在票に従って再配達を頼んだが、遅延が…"],
    ["天候による遅延の案内", "大雪の影響で、一部の地域に遅延が出て…"],
    ["料金の請求についての質問", "先月分の請求の内訳が分からず、確認を…"],
  ];
  const topics = [
    [700, 220, 62, "配送の遅延"],
    [812, 300, 40, "再配達"],
    [690, 360, 34, "天候"],
    [820, 180, 28, "料金"],
  ] as const;
  return (
    <Screen title="大量の文書を検索・分析する画面">
      <Window x={32} y={28} w={896} h={484} title="文書の検索と分析" sub="12,480件" />
      <rect x={56} y={100} width={520} height={42} fill="#fff" stroke="#c9ced5" />
      <text x={76} y={128} fill={ink} fontSize="17">
        遅延
      </text>
      <text x={556} y={128} fill={muted} fontSize="14" textAnchor="end">
        386件
      </text>
      {docs.map(([title, body], i) => {
        const y = 186 + i * 78;
        return (
          <g key={title}>
            <text x={56} y={y} fill={accent} fontSize="17" fontWeight="600">
              {title}
            </text>
            <text x={56} y={y + 28} fill={muted} fontSize="14">
              {body}
            </text>
            <line x1={56} x2={576} y1={y + 46} y2={y + 46} stroke={line} />
          </g>
        );
      })}
      <text x={620} y={128} fill={muted} fontSize="15">
        似た文書のまとまり
      </text>
      {topics.map(([cx, cy, r, label], i) => (
        <g key={label}>
          <circle cx={cx} cy={cy} r={r} fill={i === 0 ? accent : soft} stroke={accent} />
          <text x={cx} y={cy + 6} fill={i === 0 ? "#fff" : accent} fontSize={i === 0 ? 17 : 14} textAnchor="middle">
            {label}
          </text>
        </g>
      ))}
      {[
        ["配送", 180],
        ["請求", 120],
        ["手続き", 90],
      ].map(([label, w], i) => (
        <g key={label}>
          <text x={620} y={442 + i * 26} fill={ink} fontSize="14">
            {label}
          </text>
          <rect x={690} y={430 + i * 26} width={Number(w)} height={14} fill={accent} opacity={1 - i * 0.25} />
        </g>
      ))}
    </Screen>
  );
}

function Shift() {
  const days = ["月", "火", "水", "木", "金", "土", "日"];
  const staff = ["スタッフA", "スタッフB", "スタッフC", "スタッフD", "スタッフE", "スタッフF", "スタッフG"];
  // 0：休み、1：早番、2：遅番
  const plan = [
    [1, 1, 0, 2, 2, 1, 0],
    [2, 2, 1, 0, 1, 0, 2],
    [0, 1, 2, 1, 0, 2, 1],
    [1, 0, 1, 2, 1, 1, 0],
    [2, 1, 0, 1, 2, 0, 2],
    [1, 2, 2, 0, 0, 2, 1],
    [0, 2, 1, 1, 1, 0, 2],
  ];
  const x0 = 200;
  const cw = 100;
  return (
    <Screen title="シフト表の画面">
      <Window x={32} y={28} w={896} h={484} title="シフト表" sub="12月 第2週" />
      {days.map((d, i) => (
        <text key={d} x={x0 + i * cw + cw / 2} y={114} fill={muted} fontSize="16" textAnchor="middle">
          {d}
        </text>
      ))}
      {staff.map((name, r) => {
        const y = 132 + r * 50;
        return (
          <g key={name}>
            <text x={56} y={y + 28} fill={ink} fontSize="16">
              {name}
            </text>
            {plan[r].map((v, c) => {
              const absent = r === 1 && c === 2;
              const cover = r === 3 && c === 2;
              const fill = absent ? "#fff" : v === 0 ? "#f1f2f4" : v === 1 ? soft : "#d6e2f1";
              return (
                <g key={c}>
                  <rect
                    x={x0 + c * cw + 4}
                    y={y + 4}
                    width={cw - 8}
                    height={40}
                    fill={cover ? accent : fill}
                    stroke={absent ? warn : "none"}
                    strokeWidth={2}
                    strokeDasharray={absent ? "6 4" : undefined}
                  />
                  <text
                    x={x0 + c * cw + cw / 2}
                    y={y + 30}
                    fill={absent ? warn : cover ? "#fff" : v === 0 ? "#a3a9b1" : accent}
                    fontSize="15"
                    textAnchor="middle"
                  >
                    {absent ? "欠員" : v === 0 ? "休" : v === 1 ? "早番" : "遅番"}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </Screen>
  );
}

function Invoice() {
  const items = [
    ["部品 A-102", "200", "48,000"],
    ["部品 B-310", "120", "36,600"],
    ["梱包材", "1式", "8,400"],
  ];
  // 読み取った項目の枠
  const marks = [
    [598, 92, 240, 34],
    [146, 152, 300, 40],
    [598, 380, 240, 40],
  ];
  return (
    <Screen title="請求書の帳票">
      <rect width="960" height="540" fill="#dfe3e8" />
      <g transform="rotate(-2 480 270)">
        <rect x={130} y={20} width={720} height={500} fill="#fff" />
        <text x={490} y={70} fill={ink} fontSize="30" textAnchor="middle" letterSpacing="12">
          請求書
        </text>
        <text x={610} y={116} fill={ink} fontSize="15">
          請求日　2025年11月30日
        </text>
        <text x={160} y={180} fill={ink} fontSize="20">
          株式会社〇〇〇〇　御中
        </text>
        <line x1={160} x2={440} y1={190} y2={190} stroke={ink} />
        <text x={610} y={170} fill={muted} fontSize="13">
          株式会社△△△△
        </text>
        <text x={610} y={190} fill={muted} fontSize="13">
          〒000-0000 〇〇県〇〇市
        </text>
        {["品名", "数量", "金額"].map((h, i) => (
          <text key={h} x={[180, 480, 700][i]} y={248} fill={ink} fontSize="15">
            {h}
          </text>
        ))}
        <line x1={160} x2={820} y1={258} y2={258} stroke={ink} />
        {items.map(([n, q, a], i) => (
          <g key={n}>
            <text x={180} y={292 + i * 30} fill={ink} fontSize="15">
              {n}
            </text>
            <text x={480} y={292 + i * 30} fill={ink} fontSize="15">
              {q}
            </text>
            <text x={760} y={292 + i * 30} fill={ink} fontSize="15" textAnchor="end">
              {a}
            </text>
            <line x1={160} x2={820} y1={302 + i * 30} y2={302 + i * 30} stroke={line} />
          </g>
        ))}
        <text x={610} y={408} fill={ink} fontSize="19">
          合計　¥100,980
        </text>
        {marks.map(([x, y, w, h]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} fill="rgba(31,79,143,0.08)" stroke={accent} strokeWidth={2} />
        ))}
      </g>
    </Screen>
  );
}

function Chat() {
  return (
    <Screen title="社内向けチャットボットの画面">
      <Window x={32} y={28} w={896} h={484} title="社内アシスタント" />
      <rect x={470} y={104} width={420} height={50} fill={accent} />
      <text x={490} y={136} fill="#fff" fontSize="17">
        出張の日当は、1日いくらですか？
      </text>
      <rect x={70} y={182} width={600} height={200} fill={soft} />
      <text x={94} y={222} fill={ink} fontSize="17">
        国内の出張の日当は、1日 2,000円です。
      </text>
      <text x={94} y={254} fill={ink} fontSize="17">
        宿泊を伴う場合は、別に宿泊費が出ます。
      </text>
      <line x1={94} x2={646} y1={286} y2={286} stroke="#cfd9e6" />
      <text x={94} y={318} fill={muted} fontSize="14">
        出典
      </text>
      <text x={94} y={348} fill={accent} fontSize="15" textDecoration="underline">
        旅費規程　第5条（日当）
      </text>
      <text x={330} y={348} fill={accent} fontSize="15" textDecoration="underline">
        出張の手引き　p.3
      </text>
      <rect x={70} y={430} width={820} height={50} fill="#fff" stroke="#c9ced5" />
      <text x={92} y={462} fill="#a3a9b1" fontSize="16">
        質問を入力
      </text>
      <rect x={830} y={438} width={50} height={34} fill={accent} />
      <path d="M846 455h18M858 448l7 7-7 7" stroke="#fff" strokeWidth="2.5" fill="none" />
    </Screen>
  );
}

const screens: Record<string, () => ReactNode> = {
  "order-recommendation": Order,
  "document-analysis": TextData,
  "shift-optimization": Shift,
  "document-reading": Invoice,
  "generative-ai": Chat,
};

export function hasCaseScreen(slug: string) {
  return slug in screens;
}

export function CaseScreen({ slug }: { slug: string }) {
  const S = screens[slug];
  return S ? <S /> : null;
}
