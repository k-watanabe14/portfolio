import { NextResponse, type NextRequest } from "next/server";
import { pickLanguage } from "@/lib/languages";

export function proxy(request: NextRequest) {
  const lang = pickLanguage(request.headers.get("accept-language"));
  return NextResponse.redirect(new URL(`/${lang}`, request.url));
}

export const config = {
  matcher: "/",
};
