import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // ==============================
  // 1. Skip Static & API
  // ==============================

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // ==============================
  // 2. Public Routes
  // ==============================

  const publicRoutes = ["/login"];

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // ==============================
  // 3. Check Auth Cookie
  // ==============================

  const token = request.cookies.get("token");

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

// ==============================
// Matcher
// ==============================

export const config = {
  matcher: ["/((?!api|_next|favicon.ico).*)"],
};
