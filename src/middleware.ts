import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const publicPath = path === "/account/login" || path === "/account/register" || path.startsWith("/admin") || path.startsWith("/api/");
  if (!publicPath && !request.cookies.has("learner_token")) {
    return NextResponse.redirect(new URL("/account/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/training/:path*", "/clinic/:path*", "/scan", "/handbook", "/sos"] };
