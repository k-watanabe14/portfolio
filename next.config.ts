import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // **Cache Components は入れない**（ひな形の既定はオン。docs/decisions/0006）
  // 内部リンクの行き先が無ければ、型検査で落ちる（docs/rules/test.md）
  typedRoutes: true,
  experimental: {
    // 根の layout が [lang] の下にあるので、どのルートにも当たらない URL の 404 は
    // app/global-not-found.tsx が出す
    globalNotFound: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
