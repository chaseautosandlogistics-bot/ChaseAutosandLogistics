"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Car,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  ShoppingCart,
  User as UserIcon,
  X,
} from "lucide-react";
import { cn, initials } from "@/lib/utils";
import { SITE } from "@/lib/constants";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/cars", label: "Cars" },
  { href: "/electronics", label: "Electronics" },
  { href: "/about-us", label: "About Us" },
  { href: "/why-us", label: "Why Us" },
  { href: "/support", label: "Support" },
];

export interface HeaderUser {
  fullName: string;
  role: string;
  kind: "customer" | "staff";
}

export function SiteHeader({
  user,
  cartCount,
  wishlistCount,
}: {
  user: HeaderUser | null;
  cartCount: number;
  wishlistCount: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const dashboardHref = user?.kind === "staff" ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-50 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-white">
            <Car className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold text-navy-900">
              {SITE.name}
            </span>
            <span className="hidden text-[11px] font-medium uppercase tracking-widest text-brand-red sm:block">
              {SITE.slogan}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition",
                  active
                    ? "bg-navy-50 text-navy-900"
                    : "text-navy-600 hover:bg-navy-50 hover:text-navy-900"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <Link
            href="/dashboard/wishlist"
            className="relative hidden h-10 w-10 items-center justify-center rounded-xl text-navy-700 transition hover:bg-navy-50 sm:flex"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && <Counter value={wishlistCount} />}
          </Link>
          <Link
            href="/dashboard/cart"
            className="relative hidden h-10 w-10 items-center justify-center rounded-xl text-navy-700 transition hover:bg-navy-50 sm:flex"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && <Counter value={cartCount} />}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 lg:flex">
              <Link href={dashboardHref} className="btn-navy !px-4 !py-2.5">
                {user.kind === "staff" ? (
                  <LayoutDashboard className="h-4 w-4" />
                ) : (
                  <UserIcon className="h-4 w-4" />
                )}
                {user.kind === "staff" ? "Admin" : "My Dashboard"}
              </Link>
              <button
                onClick={logout}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-navy-500 transition hover:bg-navy-50 hover:text-brand-red"
                aria-label="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link href="/login" className="btn-ghost !px-4 !py-2.5">
                Login
              </Link>
              <Link href="/register" className="btn-primary !px-4 !py-2.5">
                Register
              </Link>
            </div>
          )}

          <button
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-navy-800 transition hover:bg-navy-50 lg:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-navy-100 bg-white lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-4 py-3 text-sm font-medium text-navy-700 transition hover:bg-navy-50"
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link
                href="/dashboard/cart"
                onClick={() => setOpen(false)}
                className="btn-outline !py-2.5"
              >
                <ShoppingCart className="h-4 w-4" /> Cart ({cartCount})
              </Link>
              <Link
                href="/dashboard/wishlist"
                onClick={() => setOpen(false)}
                className="btn-outline !py-2.5"
              >
                <Heart className="h-4 w-4" /> Wishlist ({wishlistCount})
              </Link>
            </div>

            <div className="mt-2 flex flex-col gap-2">
              {user ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white">
                      {initials(user.fullName)}
                    </span>
                    <span className="text-sm font-medium text-navy-900">
                      {user.fullName}
                    </span>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="btn-navy w-full"
                  >
                    {user.kind === "staff" ? "Admin Dashboard" : "My Dashboard"}
                  </Link>
                  <button onClick={logout} className="btn-outline w-full">
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="btn-outline w-full"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="btn-primary w-full"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Counter({ value }: { value: number }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-bold text-white">
      {value > 9 ? "9+" : value}
    </span>
  );
}
