import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

const PROTECTED_CUSTOMER = ["/dashboard", "/checkout"];
const PROTECTED_STAFF = ["/admin"];
const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password"];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  const isStaffRoute = PROTECTED_STAFF.some((p) => pathname.startsWith(p));
  const isCustomerRoute = PROTECTED_CUSTOMER.some((p) => pathname.startsWith(p));
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  if (isStaffRoute) {
    if (!session || session.kind !== "staff") {
      const url = new URL("/login", req.url);
      url.searchParams.set("redirect", pathname + search);
      return NextResponse.redirect(url);
    }
  }

  if (isCustomerRoute) {
    if (!session || session.kind !== "customer") {
      const url = new URL("/login", req.url);
      url.searchParams.set("redirect", pathname + search);
      return NextResponse.redirect(url);
    }
  }

  if (isAuthRoute && session) {
    const target = session.kind === "staff" ? "/admin" : "/dashboard";
    return NextResponse.redirect(new URL(target, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/checkout",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
