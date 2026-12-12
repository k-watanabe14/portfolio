import type { Area, SkillGroup, StackIconName } from "@/lib/content";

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
  forecasting: (
    <>
      <path d="M3.5 4v16.5H20.5" />
      <path d="M6.5 15.5l3.5-4 3 2.5 5-6.5" />
      <path d="M15.5 7.5h2.5V10" />
    </>
  ),
  language: (
    <>
      <path d="M6 3h8.5L19 7.5V21H6z" />
      <path d="M14.5 3v4.5H19" />
      <path d="M9 12h7M9 15h7M9 18h4.5" />
    </>
  ),
  vision: (
    <>
      <path d="M3.5 8V3.5H8M16 3.5h4.5V8M20.5 16v4.5H16M8 20.5H3.5V16" />
      <circle cx="12" cy="10" r="2.5" />
      <path d="M7.5 17c.8-2.2 2.5-3.5 4.5-3.5s3.7 1.3 4.5 3.5" />
    </>
  ),
  optimization: (
    <>
      <circle cx="6" cy="17" r="1" />
      <circle cx="9.5" cy="13" r="1" />
      <circle cx="13" cy="14.5" r="1" />
      <circle cx="16" cy="9" r="1" />
      <circle cx="19" cy="6.5" r="1" />
      <path d="M4 19.5L20.5 4.5" strokeDasharray="2 2" />
    </>
  ),
  "generative-ai": (
    <>
      <path d="M10 4.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6z" />
      <path d="M18 3v4M16 5h4M18.5 16v3M17 17.5h3" />
    </>
  ),
  "ai-development": (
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

export function WorkIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <rect x="3.5" y="7" width="17" height="12.5" rx="2" />
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3.5 12.5h17" />
    </Svg>
  );
}

export function IndustryIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M3 20h18M5 20V9l5 3V9l5 3V5h4v15" />
    </Svg>
  );
}

export function CalendarIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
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

export function HomeIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M10 20v-5h4v5" />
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

export function CompassIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5z" />
    </Svg>
  );
}

export function CodeIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" />
    </Svg>
  );
}

export function ArrowIcon({ size }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

const skillIcons: Record<SkillGroup, React.ReactNode> = {
  languages: <path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5" />,
  ai: (
    <>
      <path d="M10 4.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6z" />
      <path d="M18 3v4M16 5h4M18.5 16v3M17 17.5h3" />
    </>
  ),
  web: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <path d="M3 9h18M6 6.75h.01M8.5 6.75h.01" />
    </>
  ),
  databases: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" />
      <path d="M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13" />
      <path d="M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5" />
    </>
  ),
  cloud: <path d="M17.5 19H8a5.5 5.5 0 1 1 1.3-10.85A6 6 0 0 1 20.9 10 4.5 4.5 0 0 1 17.5 19z" />,
  tools: (
    <>
      <circle cx="6" cy="5.5" r="2" />
      <circle cx="6" cy="18.5" r="2" />
      <circle cx="18" cy="8" r="2" />
      <path d="M6 7.5v9M18 10c0 4-4 4.5-10.5 7" />
    </>
  ),
};

export function SkillIcon({ group, size }: IconProps & { group: SkillGroup }) {
  return <Svg size={size}>{skillIcons[group]}</Svg>;
}

const stackIcons: Record<StackIconName, React.ReactNode> = {
  document: areaIcons.language,
  text: <path d="M5 7V4.5h14V7M12 4.5v15M9 19.5h6" />,
  spark: areaIcons["generative-ai"],
  merge: (
    <>
      <path d="M5.5 3.5v2.5c0 3 6.5 4 6.5 8v6.5M18.5 3.5v2.5c0 3-6.5 4-6.5 8" />
      <path d="M9 17.5l3 3 3-3" />
    </>
  ),
  screen: skillIcons.web,
  system: (
    <>
      <rect x="4" y="4" width="16" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="16" height="6.5" rx="1.5" />
      <path d="M7.5 7.25h.01M7.5 16.75h.01M11 7.25h5.5M11 16.75h5.5" />
    </>
  ),
  database: skillIcons.databases,
  api: <path d="M4 8.5h14M14.5 5L18 8.5 14.5 12M20 15.5H6M9.5 12L6 15.5 9.5 19" />,
  model: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="1.5" />
      <path d="M10 10h4v4h-4zM9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" />
    </>
  ),
  camera: (
    <>
      <rect x="3" y="7" width="12" height="10" rx="2" />
      <path d="M15 10.5l6-3.5v10l-6-3.5" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  files: (
    <>
      <path d="M8.5 6.5v-3H16l3.5 3.5v10.5H16" />
      <path d="M4.5 6.5H12l3.5 3.5v10.5h-11z" />
    </>
  ),
  chart: <path d="M3.5 20.5h17M6.5 20.5v-6M11 20.5V9.5M15.5 20.5v-8M19.5 20.5V5" />,
  rules: (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
};

export function StackIcon({ icon, size }: IconProps & { icon: StackIconName }) {
  return <Svg size={size}>{stackIcons[icon]}</Svg>;
}
