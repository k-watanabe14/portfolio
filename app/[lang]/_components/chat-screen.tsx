import type { ReactNode } from "react";

const ink = "#1b1f24";
const muted = "#7a828c";
const line = "#e3e6ea";
const soft = "#eef3f9";
const accent = "#1f4f8f";

function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <svg className="case-screen" viewBox="0 0 960 540" role="img" aria-label={title}>
      <rect width="960" height="540" fill="#dfe3e8" />
      {children}
    </svg>
  );
}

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

export function ChatScreen() {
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
