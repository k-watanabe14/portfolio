import { NextResponse, type NextRequest } from "next/server";
import { languagePath } from "@/lib/languages";

export function proxy(request: NextRequest) {
  const path = languagePath(request.nextUrl.pathname, request.headers.get("accept-language"));
  if (!path) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = path;
  return NextResponse.redirect(url);
}

export const config = {
  // _ で始まる道（_next など）、icon、apple-icon、点を含む道（robots.txt・画像など）は通さない
  matcher: "/((?!_|icon$|apple-icon$|.*\\.).*)",
};
