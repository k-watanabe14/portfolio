import type { Area } from "@/lib/content";

// 細い線のアイコン。事例の領域と、事例の詳細のページの見出しに使う（docs/decisions/0043）
// 絵柄はこのサイトのために描いたもの。ロゴは使わない（docs/rules/content.md 3章）

type IconProps = { size?: number };

function Svg({ size = 24, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const areaIcons: Record<Area, React.ReactNode> = {
  需要予測: (
    <>
      <path d="M3.5 4v16.5H20.5" />
      <path d="M6.5 15.5l3.5-4 3 2.5 5-6.5" />
      <path d="M15.5 7.5h2.5V10" />
    </>
  ),
  自然言語処理: (
    <>
      <path d="M6 3h8.5L19 7.5V21H6z" />
      <path d="M14.5 3v4.5H19" />
      <path d="M9 12h7M9 15h7M9 18h4.5" />
    </>
  ),
  画像認識: (
    <>
      <path d="M3.5 8V3.5H8M16 3.5h4.5V8M20.5 16v4.5H16M8 20.5H3.5V16" />
      <circle cx="12" cy="10" r="2.5" />
      <path d="M7.5 17c.8-2.2 2.5-3.5 4.5-3.5s3.7 1.3 4.5 3.5" />
    </>
  ),
  "回帰・最適化": (
    <>
      <circle cx="6" cy="17" r="1" />
      <circle cx="9.5" cy="13" r="1" />
      <circle cx="13" cy="14.5" r="1" />
      <circle cx="16" cy="9" r="1" />
      <circle cx="19" cy="6.5" r="1" />
      <path d="M4 19.5L20.5 4.5" strokeDasharray="2 2" />
    </>
  ),
  "生成 AI": (
    <>
      <path d="M10 4.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6z" />
      <path d="M18 3v4M16 5h4M18.5 16v3M17 17.5h3" />
    </>
  ),
  "AI 駆動開発": (
    <>
      <path d="M5 9h14v10H5z" />
      <path d="M12 9V5.5M10.5 4.5h3" />
      <circle cx="9.5" cy="13.5" r="1" />
      <circle cx="14.5" cy="13.5" r="1" />
      <path d="M10 16.5h4M3 12.5v3M21 12.5v3" />
    </>
  ),
};

export function AreaIcon({ area, size }: IconProps & { area: Area }) {
  return <Svg size={size}>{areaIcons[area]}</Svg>;
}

// 背景と課題
export function ChallengeIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v5.5M12 16v.5" />
    </Svg>
  );
}

// 取り組み
export function ActionIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M4 6h10M4 12h16M4 18h12" />
      <path d="M17 3.5L19.5 6 17 8.5" />
    </Svg>
  );
}

// 結果
export function ResultIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M5.5 21V3.5" />
      <path d="M5.5 4h12l-2.5 4 2.5 4h-12" />
    </Svg>
  );
}

export function PersonIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
    </Svg>
  );
}

export function ScanIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M3.5 8V3.5H8M16 3.5h4.5V8M20.5 16v4.5H16M8 20.5H3.5V16" />
      <path d="M7.5 9h9M7.5 12h9M7.5 15h6" />
    </Svg>
  );
}

export function MergeIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M3.5 6h4l5 6h8M3.5 18h4l5-6" />
      <path d="M18 9.5l2.5 2.5-2.5 2.5" />
    </Svg>
  );
}

// 経歴のページの自己紹介に使う（docs/decisions/0049）
export function HomeIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M10 20v-5h4v5" />
    </Svg>
  );
}

export function StudyIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M2.5 9 12 4.5 21.5 9 12 13.5z" />
      <path d="M6.5 11v4.5c1.5 1.5 3.3 2.2 5.5 2.2s4-.7 5.5-2.2V11" />
      <path d="M21.5 9v5" />
    </Svg>
  );
}

export function TravelIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M10.5 13.5 3 11l1.5-1.5 8 .5 4.5-4.5c.8-.8 2.2-.8 3 0s.8 2.2 0 3L15.5 13l.5 8-1.5 1.5-2.5-7.5" />
      <path d="M6 18l1.5-1.5M4 16.5l1.5 1.5" />
    </Svg>
  );
}

export function BookIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M12 6.5c-2-1.5-5-2-8.5-1.5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" />
      <path d="M12 6.5v13" />
    </Svg>
  );
}

export function BikeIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <circle cx="6" cy="16" r="3.5" />
      <circle cx="18" cy="16" r="3.5" />
      <path d="M6 16l4-7h6l2 7M10 9l3 7h-7M14.5 6.5H17l-1 2.5" />
    </Svg>
  );
}
