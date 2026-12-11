import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { content } from "@/lib/content";
import { isLanguage, languages, type Language } from "@/lib/languages";
import { words } from "@/lib/words";
import { colors } from "@/lib/colors";

export const alt = "Kazuma Watanabe";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const domain = "kazumawatanabe.com";

export function generateStaticParams() {
  return languages.map((lang) => ({ lang }));
}

async function japaneseFont(text: string) {
  try {
    const query = new URLSearchParams({ family: "Noto Sans JP:wght@500", text });
    const css = await (await fetch(`https://fonts.googleapis.com/css2?${query}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

function lines(lang: Language) {
  const t = content(lang).home;
  return { name: words[lang].name, kicker: t.kicker, message: t.message };
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: value } = await params;
  const wanted: Language = isLanguage(value) ? value : "en";
  const portrait = await readFile(join(process.cwd(), "public/images/portrait.jpg"), "base64");

  const ja = lines("ja");
  const font = wanted === "ja" ? await japaneseFont([...Object.values(ja), "Kazuma Watanabe", domain].join("")) : null;
  const lang: Language = font ? "ja" : "en";
  const { name, kicker, message } = lang === "ja" ? ja : lines("en");

  return new ImageResponse(
    (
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
          {lang === "ja" ? <div style={{ fontSize: 30, color: colors.secondary, marginTop: 4 }}>Kazuma Watanabe</div> : null}
          <div style={{ display: "flex", flexDirection: "column", fontSize: 34, color: colors.ink, marginTop: 48 }}>
            {message.split(/(?<=、)/).map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
          <div style={{ fontSize: 24, color: colors.muted, marginTop: 48 }}>{domain}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: font ? [{ name: "Noto Sans JP", data: font, weight: 500, style: "normal" }] : undefined,
    },
  );
}
