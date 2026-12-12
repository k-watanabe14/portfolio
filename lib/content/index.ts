import type { Language } from "../languages";
import { en } from "./en";
import { ja } from "./ja";

export const ask = /［本人に聞く：[^］]*］/g;

export const phases = ["concept", "proposal", "requirements", "design", "development", "testing", "operation"] as const;
export type Phase = (typeof phases)[number];

export const areas = ["forecasting", "language", "vision", "optimization", "generative-ai", "ai-development"] as const;
export type Area = (typeof areas)[number];

type Month = "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12";
export type YearMonth = `${number}-${Month}`;

export const slugs = [
  "demand-forecasting",
  "order-recommendation",
  "document-analysis",
  "occupancy",
  "seating",
  "shift-optimization",
  "document-reading",
  "generative-ai",
  "data-platform",
  "hontabi",
] as const;
export type Slug = (typeof slugs)[number];
export type TermIcon = "rate" | "hours" | "contract" | "consultation";

export function isSlug(value: string): value is Slug {
  return (slugs as readonly string[]).includes(value);
}

type CaseFacts = {
  group: "work" | "development";
  area: Area;
  phases: Phase[];
  from: YearMonth;
  to?: YearMonth;
  technologies: string[];
};

export const site = {
  email: "info@kazumawatanabe.com",
  linkedin: "https://www.linkedin.com/in/kazuma-watanabe/",
  note: "https://note.com/kazuma_watanabe0/n/n480e8525c447",
  hontotabibito: "https://hontotabibito.com/",
} as const;

const caseFacts = {
  "demand-forecasting": {
    group: "work",
    area: "forecasting",
    phases: ["proposal", "requirements", "design", "development", "testing"],
    from: "2021-04",
    to: "2022-09",
    technologies: ["Python", "R", "AWS", "PostgreSQL", "Vue.js", "GitHub"],
  },
  "order-recommendation": {
    group: "work",
    area: "forecasting",
    phases: ["design", "development", "testing", "operation"],
    from: "2022-10",
    to: "2023-05",
    technologies: ["Python", "SQL", "Spark", "LightGBM", "MLflow", "AWS", "GitLab"],
  },
  "document-analysis": {
    group: "work",
    area: "language",
    phases: ["proposal", "development", "testing", "operation"],
    from: "2018-07",
    to: "2020-06",
    technologies: ["Python", "Java", "Docker", "Kubernetes", "Spark", "PostgreSQL"],
  },
  occupancy: {
    group: "work",
    area: "vision",
    phases: ["proposal", "requirements", "design", "development", "testing"],
    from: "2024-03",
    to: "2025-04",
    technologies: ["Python", "AWS", "GitLab"],
  },
  seating: {
    group: "work",
    area: "optimization",
    phases: ["requirements", "design", "development", "testing", "operation"],
    from: "2023-05",
    to: "2024-12",
    technologies: ["Python", "AWS", "GitLab"],
  },
  "shift-optimization": {
    group: "work",
    area: "optimization",
    phases: ["proposal", "requirements", "design", "development", "testing"],
    from: "2025-12",
    to: "2026-07",
    technologies: ["Python"],
  },
  "document-reading": {
    group: "work",
    area: "generative-ai",
    phases: ["proposal", "requirements", "design", "development", "testing"],
    from: "2025-08",
    to: "2025-12",
    technologies: ["Python", "AWS", "GitLab", "PaddleOCR", "Claude", "Next.js"],
  },
  "generative-ai": {
    group: "work",
    area: "generative-ai",
    phases: ["requirements", "design", "development", "testing", "operation"],
    from: "2024-06",
    to: "2026-03",
    technologies: ["Python", "TypeScript", "Next.js", "Streamlit", "Django", "MySQL", "Azure"],
  },
  "data-platform": {
    group: "work",
    area: "generative-ai",
    phases: ["concept", "proposal", "requirements", "design", "development"],
    from: "2025-02",
    technologies: ["Python", "SQL", "BigQuery", "Gemini", "Power BI"],
  },
  hontabi: {
    group: "development",
    area: "ai-development",
    phases: ["concept", "proposal", "requirements", "design", "development", "testing", "operation"],
    from: "2026-07",
    technologies: ["TypeScript", "Next.js", "React", "Prisma", "Supabase", "Vercel", "GitHub", "Claude Code"],
  },
} satisfies Record<Slug, CaseFacts>;

export type CaseText = {
  field: string;
  title: string;
  short: string;
  industry?: string;
  role: string;
  roleDetail: string;
  summary: string;
  challenge: string;
  actions: string[];
  result: string;
  highlight?: { value: number; unit: string; label: string };
  reasons?: string[];
  hard?: { problem: string; fix: string; after: string }[];
  changes?: { label: string; before: string; after: string }[];
  changesNote?: string;
  stack?: {
    flow: (StackNode | StackNode[])[];
    base?: { label: string; tech: string[]; icon: StackIconName; aside?: string; rel?: StackRel }[];
  };
};

export const stackIcons = [
  "document",
  "text",
  "spark",
  "merge",
  "screen",
  "system",
  "database",
  "api",
  "model",
  "camera",
  "phone",
  "files",
  "chart",
  "rules",
  "cloud",
  "code",
] as const;
export type StackIconName = (typeof stackIcons)[number];
export type StackRel =
  | { hosts: [number, number] }
  | { col: number; to: { node: number[] } | { host: true } | { base: number }; label?: string; back?: boolean };
// aside: 箱に小さく添える一言（「ベータ版は Streamlit」など）
export type StackNode = { role: string; tech?: string[]; icon: StackIconName; aside?: string };

export type CaseStudy = CaseFacts & CaseText & { slug: Slug };

export const careerSteps = ["japan-post", "ibm", "accenture", "independent"] as const;
export type CareerStep = (typeof careerSteps)[number];

export const career: Record<CareerStep, { from: number; to?: number }> = {
  "japan-post": { from: 2016, to: 2018 },
  ibm: { from: 2018, to: 2020 },
  accenture: { from: 2020, to: 2023 },
  independent: { from: 2023 },
};

export const clientKeys = ["coopy", "jp-digital", "signate"] as const;
export type ClientKey = (typeof clientKeys)[number];

export const clients: Record<ClientKey, { from: number; to?: number }> = {
  coopy: { from: 2023, to: 2025 },
  signate: { from: 2024 },
  "jp-digital": { from: 2024, to: 2026 },
};

export const skillGroups = ["languages", "ai", "web", "databases", "cloud", "tools"] as const;
export type SkillGroup = (typeof skillGroups)[number];

export const skills: Record<SkillGroup, string[]> = {
  languages: ["Python", "SQL", "TypeScript", "JavaScript", "R", "Java", "Shell"],
  ai: ["pandas", "LightGBM", "Azure OpenAI", "Jupyter Notebook", "Streamlit", "MLflow", "Spark"],
  web: ["Next.js", "Django", "React", "Vue.js", "Node.js"],
  databases: ["PostgreSQL", "MySQL", "BigQuery"],
  cloud: ["AWS", "Azure", "Vercel", "Supabase", "Google Cloud"],
  tools: ["GitHub", "GitLab", "Claude Code", "VS Code", "Docker", "Linux", "Kubernetes", "Jenkins"],
};

export type Content = {
  home: {
    kicker: string;
    message: string;
    accents: string[];
    lead: string;
    steps: string[];
    people: { value: number; unit: string; label: string }[];
    portraitAlt: string;
    consulting: { name: string; body: string };
    development: { name: string; body: string };
  };
  about: {
    role: string;
    story: string;
    note: string;
    career: Record<CareerStep, { name: string; note?: string; role: string }>;
    clients: Record<ClientKey, { name: string; role: string }>;
    skillsLead: string;
    school: { year: number; name: string; note?: string }[];
    exams: { year: number; name: string }[];
    bookclub: {
      alt: string;
      lead: string;
      body: string;
      link: string;
      ring: string;
    };
    triathlon: { alt: string; label: string; lead: string; body: string };
    travel: { alt: string; label: string; lead: string; body: string };
    triathlonSwim: { alt: string; label: string };
    triathlonRun: { alt: string; label: string };
    travelSea: { alt: string; label: string };
    travelRiver: { alt: string; label: string };
  };
  contact: { description: string; terms: { icon: TermIcon; term: string; value: string; detail?: string }[] };
  casesLead: string;
  cases: Record<Slug, CaseText>;
};

const contents: Record<Language, Content> = { ja, en };

// 社名に添え書き（「出向」など）を括弧で付けた、1行で出すときの名前
export function careerName(lang: Language, { name, note }: { name: string; note?: string }) {
  if (!note) return name;
  return lang === "ja" ? `${name}（${note}）` : `${name} (${note})`;
}

export function content(lang: Language): Content {
  return contents[lang];
}

export function caseStudies(lang: Language): CaseStudy[] {
  const { cases } = content(lang);
  return slugs.map((slug) => ({ slug, ...caseFacts[slug], ...cases[slug] }));
}

export function caseStudy(lang: Language, slug: Slug): CaseStudy {
  return { slug, ...caseFacts[slug], ...content(lang).cases[slug] };
}
