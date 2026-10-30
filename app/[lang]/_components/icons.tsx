// 細い線のアイコン。手本（yasudayuko.com）の細い線に合わせる。
// 自分で描いたもので、素材のサービスや AI の画像は使わない（docs/rules/design.md 4章）。
// 箱や丸で囲まず、線だけで置く（同じ章の「使わない型」）

const paths = {
  // 頼めること
  route: "M5 19c0-3 2-4 5-4h4c3 0 5-1 5-4M5 19a2 2 0 1 0 0 .01M19 5a2 2 0 1 0 0 .01M19 7v4",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  // 事例
  chart: "M3 20h18M5 16l4-5 4 3 6-8M15 6h4v4",
  chat: "M4 5h16v11H9l-5 4z M8 10h8M8 13h5",
  nodes: "M5 6a2 2 0 1 0 0 .01M19 6a2 2 0 1 0 0 .01M12 18a2 2 0 1 0 0 .01M7 6h10M6 8l5 8M18 8l-5 8",
  book: "M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5c-3-.5-6 0-8 1.5zM12 6v14.5",
  // 事例の段
  building: "M4 21V5l8-2v18M12 9h8v12M3 21h18M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2",
  question: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.2v.1",
  person: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-7 8-7s8 3 8 7",
  steps: "M4 18h5v-4h5v-4h6M17 7l3 3-3 3",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  // 頼み方
  mail: "M3 6h18v12H3zM3 6l9 7 9-7",
  talk: "M3 5h11v8H7l-4 3zM10 16h7l4 3V11h-4",
  document: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 15h7M9 18h4",
  sign: "M4 20h16M6 16l9-9 3 3-9 9H6zM13 9l3 3",
  yen: "M6 4l6 8 6-8M12 12v8M7 13h10M7 16.5h10",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  laptop: "M5 6h14v10H5zM3 19h18",
  // 人となり
  run: "M14 5a1.5 1.5 0 1 0 0 .01M8 21l3-6 3 2v4M11 15l1-5 4 2 3-1M12 10l-3-1-3 3",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9",
  home: "M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 28, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className ?? "icon"}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
