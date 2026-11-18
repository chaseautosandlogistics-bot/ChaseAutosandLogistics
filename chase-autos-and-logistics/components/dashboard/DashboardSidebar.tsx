"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  Car,
  CreditCard,
  Heart,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Monitor,
  Package,
  Settings,
  ShoppingCart,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/orders", label: "Orders", icon: Package },
  { href: "/dashboard/preorders", label: "Preorders", icon: Zap },
  { href: "/dashboard/cart", label: "Cart", icon: ShoppingCart },
  { href: "/dashboard/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/tickets", label: "Support", icon: LifeBuoy },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar({ unreadCount = 0 }: { unreadCount?: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(item: NavItem) {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
              active
                ? "bg-navy text-white shadow-soft"
                : "text-navy-600 hover:bg-navy-50 hover:text-navy-900"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">{item.label}</span>
            {item.href === "/dashboard/notifications" && unreadCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-red px-1.5 text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const shopping = (
    <div className="mt-3 border-t border-navy-100 pt-3">
      <p className="px-3.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-navy-400">
        Continue shopping
      </p>
      <Link
        href="/cars"
        onClick={() => setOpen(false)}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-navy-600 transition hover:bg-navy-50 hover:text-navy-900"
      >
        <Car className="h-4 w-4 shrink-0" />
        Browse cars
      </Link>
      <Link
        href="/electronics"
        onClick={() => setOpen(false)}
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-navy-600 transition hover:bg-navy-50 hover:text-navy-900"
      >
        <Monitor className="h-4 w-4 shrink-0" />
        Browse electronics
      </Link>
    </div>
  );

  return (
    <>
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn-outline w-full justify-between"
        >
          <span className="flex items-center gap-2">
            <Menu className="h-4 w-4" />
            Dashboard menu
          </span>
        </button>
      </div>

      <aside className="sticky top-24 hidden lg:block">
        <div className="rounded-2xl border border-navy-100 bg-white p-3 shadow-soft">
          {nav}
          {shopping}
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-navy-950/50 backdrop-blur-sm"
          />
          <div className="absolute left-0 top-0 h-full w-72 max-w-[85%] animate-fade-in overflow-y-auto bg-white p-4 shadow-strong">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-lg font-bold text-navy-900">
                Dashboard
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-navy-400 transition hover:bg-navy-50 hover:text-navy-900"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
            {shopping}
          </div>
        </div>
      )}
    </>
  );
}
