import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

const PROTECTED_CUSTOMER = ["/dashboard", "/checkout"];
const PROTECTED_STAFF = ["/admin"];
const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password"];

/** The landing page that belongs to each account kind. */
function homePathFor(kind: "customer" | "staff") {
  return kind === "staff" ? "/admin" : "/dashboard";
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  const isStaffRoute = PROTECTED_STAFF.some((p) => pathname.startsWith(p));
  const isCustomerRoute = PROTECTED_CUSTOMER.some((p) => pathname.startsWith(p));
  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  if (isStaffRoute && session?.kind !== "staff") {
    // Signed-in customers are denied the admin console and sent to their
    // dashboard. Anonymous visitors are asked to sign in first.
    if (session) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    const url = new URL("/login", req.url);
    url.searchParams.set("redirect", pathname + search);
    return NextResponse.redirect(url);
  }

  if (isCustomerRoute && session?.kind !== "customer") {
    // Staff accounts operate from the admin console, not the customer area.
    if (session) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    const url = new URL("/login", req.url);
    url.searchParams.set("redirect", pathname + search);
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL(homePathFor(session.kind), req.url));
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
