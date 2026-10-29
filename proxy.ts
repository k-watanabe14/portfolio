import { NextResponse, type NextRequest } from "next/server";
import { pickLanguage } from "@/lib/languages";

// `/` だけを、ブラウザの言語設定で各言語のトップへ送る（docs/decisions/0005）。
// 言語の版どうしのあいだでは飛ばさない（docs/rules/screen.md 2章）
export function proxy(request: NextRequest) {
  const lang = pickLanguage(request.headers.get("accept-language"));
  return NextResponse.redirect(new URL(`/${lang}`, request.url));
}

export const config = {
  matcher: "/",
};
