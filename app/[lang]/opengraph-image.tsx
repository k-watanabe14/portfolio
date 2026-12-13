import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { isLanguage, languages, type Language } from "@/lib/languages";
import { colors } from "@/lib/colors";
import { ogLines } from "@/lib/og";

export const alt = "Kazuma Watanabe";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

/** Noto Sans JP 500 から、描く文字だけを抜き出したもの。作り直し方は assets/og/README.md */
function japaneseFont() {
  return readFile(join(process.cwd(), "assets/og/noto-sans-jp-500.ttf"));
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: value } = await params;
  const lang: Language = isLanguage(value) ? value : "en";
  const portrait = await readFile(join(process.cwd(), "public/images/portrait.jpg"), "base64");
  const font = lang === "ja" ? await japaneseFont() : null;
  const { name, kicker, message, romaji, domain } = ogLines(lang);

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: colors.bg }}>
      <img src={`data:image/jpeg;base64,${portrait}`} width={630} height={630} alt="" style={{ objectFit: "cover" }} />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 72px",
          borderTop: `12px solid ${colors.accent}`,
        }}
      >
        <div style={{ fontSize: 28, color: colors.accent }}>{kicker}</div>
        <div style={{ fontSize: 76, color: colors.ink, marginTop: 20 }}>{name}</div>
        {lang === "ja" ? <div style={{ fontSize: 30, color: colors.secondary, marginTop: 4 }}>{romaji}</div> : null}
        <div style={{ display: "flex", flexDirection: "column", fontSize: 34, color: colors.ink, marginTop: 48 }}>
          {message.split(/(?<=、)/).map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        <div style={{ fontSize: 24, color: colors.muted, marginTop: 48 }}>{domain}</div>
      </div>
    </div>,
    {
      ...size,
      fonts: font ? [{ name: "Noto Sans JP", data: font, weight: 500, style: "normal" }] : undefined,
    },
  );
}
