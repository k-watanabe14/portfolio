import type { Language } from "../languages";
import { ja } from "./ja";

export const ask = /［本人に聞く：[^］]*］/g;

export const phases = ["proposal", "requirements", "design", "development", "testing", "operation"] as const;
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
  link?: string;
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
    phases: [
      "proposal",
      "requirements",
      "design",
      "development",
      "testing"
    ],
    from: "2021-04",
    to: "2022-09",
    technologies: [
      "Python",
      "R",
      "AWS",
      "PostgreSQL",
      "Vue.js",
      "GitHub"
    ]
  },
  "order-recommendation": {
    group: "work",
    area: "forecasting",
    phases: [
      "design",
      "development",
      "testing",
      "operation"
    ],
    from: "2022-10",
    to: "2023-05",
    technologies: [
      "Python",
      "SQL",
      "Spark",
      "LightGBM",
      "MLflow",
      "AWS",
      "GitLab"
    ]
  },
  "document-analysis": {
    group: "work",
    area: "language",
    phases: [
      "proposal",
      "development",
      "testing",
      "operation"
    ],
    from: "2018-07",
    to: "2020-06",
    technologies: [
      "Python",
      "Java",
      "Docker",
      "Kubernetes",
      "Spark",
      "PostgreSQL"
    ]
  },
  "occupancy": {
    group: "work",
    area: "vision",
    phases: [
      "proposal",
      "requirements",
      "design",
      "development",
      "testing"
    ],
    from: "2024-03",
    to: "2025-04",
    technologies: [
      "Python",
      "AWS",
      "GitLab"
    ]
  },
  "seating": {
    group: "work",
    area: "optimization",
    phases: [
      "requirements",
      "design",
      "development",
      "testing",
      "operation"
    ],
    from: "2023-05",
    to: "2024-12",
    technologies: [
      "Python",
      "AWS",
      "GitLab"
    ]
  },
  "shift-optimization": {
    group: "work",
    area: "optimization",
    phases: [
      "proposal",
      "requirements",
      "design",
      "development",
      "testing"
    ],
    from: "2025-12",
    to: "2026-07",
    technologies: [
      "Python"
    ]
  },
  "document-reading": {
    group: "work",
    area: "generative-ai",
    phases: [
      "proposal",
      "requirements",
      "design",
      "development",
      "testing"
    ],
    from: "2025-08",
    to: "2025-12",
    technologies: [
      "Python",
      "AWS",
      "GitLab",
      "PaddleOCR",
      "Claude",
      "Next.js"
    ]
  },
  "generative-ai": {
    group: "work",
    area: "generative-ai",
    phases: [
      "requirements",
      "design",
      "development",
      "testing",
      "operation"
    ],
    from: "2024-06",
    to: "2026-03",
    technologies: [
      "Python",
      "TypeScript",
      "Next.js",
      "Streamlit",
      "Django",
      "MySQL",
      "Azure"
    ]
  },
  "data-platform": {
    group: "work",
    area: "generative-ai",
    phases: [
      "proposal",
      "requirements",
      "design",
      "development"
    ],
    from: "2025-02",
    technologies: [
      "Python",
      "SQL",
      "BigQuery",
      "Gemini",
      "Power BI"
    ]
  },
  "hontabi": {
    group: "development",
    area: "ai-development",
    phases: [
      "proposal",
      "requirements",
      "design",
      "development",
      "testing",
      "operation"
    ],
    from: "2026-07",
    technologies: [
      "TypeScript",
      "Next.js",
      "React",
      "Prisma",
      "Supabase",
      "Vercel",
      "GitHub",
      "Claude Code"
    ],
    link: site.hontotabibito
  },
} satisfies Record<Slug, CaseFacts>;

export type CaseText = {
  field: string;
  title: string;
  short: string;
  kind: string;
  industry?: string;
  role: string;
  roleDetail: string;
  summary: string;
  challenge: string;
  actions: string[];
  result: string;
  notes?: { heading: string; body: string }[];
  linkLabel?: string;
};

export type CaseStudy = CaseFacts & CaseText & { slug: Slug };

export const careerSteps = ["japan-post", "ibm", "accenture", "independent"] as const;
export type CareerStep = (typeof careerSteps)[number];

export const career: Record<CareerStep, { from: number; to?: number }> = {
  "japan-post": { from: 2016, to: 2018 },
  ibm: { from: 2018, to: 2020 },
  accenture: { from: 2020, to: 2023 },
  independent: { from: 2023 },
};

export const educationYears = [2014, 2016, 2017, 2018, 2019] as const;
export type EducationYear = (typeof educationYears)[number];

export type Content = {
  home: {
    kicker: string;
    message: string;
    lead: string;
    portraitAlt: string;
    steps: string[];
    consulting: { name: string; body: string };
    development: { name: string; body: string };
    areasLead: string;
    profile: string;
  };
  about: {
    lead: string;
    photoAlt: string;
    facts: { home: string; study: string; bike: string };
    note: string;
    career: Record<CareerStep, { name: string; points: string[] }>;
    education: Record<EducationYear, string>;
    bookclub: { alt: string; lead: string; body: string; link: string };
    travel: { alt: string; lead: string; body: string };
  };
  contact: { terms: { term: string; body: string }[] };
  cases: Record<Slug, CaseText>;
};

const contents: Partial<Record<Language, Content>> = { ja };

export function hasContent(lang: Language) {
  return lang in contents;
}

export function content(lang: Language): Content {
  const found = contents[lang];
  if (!found) throw new Error(`${lang} の本文が無い`);
  return found;
}

export function caseStudies(lang: Language): CaseStudy[] {
  const { cases } = content(lang);
  return slugs.map((slug) => ({ slug, ...caseFacts[slug], ...cases[slug] }));
}

export function caseStudy(lang: Language, slug: Slug): CaseStudy {
  return { slug, ...caseFacts[slug], ...content(lang).cases[slug] };
}
