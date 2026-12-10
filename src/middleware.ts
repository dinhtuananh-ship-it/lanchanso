import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const publicPath = path === "/account/login" || path === "/account/register" || path.startsWith("/admin") || path.startsWith("/api/");
  if (!publicPath && !request.cookies.has("learner_token")) {
    const loginUrl = new URL("/account/login", request.url);
    loginUrl.searchParams.set("next", path + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/training/:path*", "/clinic/:path*", "/scan", "/handbook", "/sos"] };
