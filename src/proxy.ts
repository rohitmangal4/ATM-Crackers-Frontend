import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value;
  const { pathname } = request.nextUrl;

  // 1. Admin route protection
  if (pathname.startsWith("/admin")) {
    if (!token) {
      const url = new URL("/login", request.url);
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
    if (role !== "ADMIN" && role !== "STAFF") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    
    // Restrict staff from accessing admin-only pages
    if (role === "STAFF") {
      const adminOnlyPaths = [
        "/admin/settings",
        "/admin/audit-logs",
        "/admin/banners",
        "/admin/offers",
        "/admin/coupons",
        "/admin/customers",
        "/admin/reports",
      ];
      if (adminOnlyPaths.some((p) => pathname.startsWith(p))) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    }
  }

  // 2. Customer protected routes
  if (pathname.startsWith("/checkout") || pathname.startsWith("/orders")) {
    if (!token) {
      const url = new URL("/signin", request.url);
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
  }

  // 3. Prevent logged-in users from seeing auth forms
  if (pathname === "/login") {
    if (token && (role === "ADMIN" || role === "STAFF")) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  if (pathname === "/signin") {
    if (token) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/login",
    "/signin",
  ],
};
