"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  CalendarClock,
  Car,
  CreditCard,
  FileText,
  LayoutDashboard,
  LifeBuoy,
  MonitorSmartphone,
  ScrollText,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tags,
  TicketPercent,
  Truck,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminNavItem } from "./types";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  reports: BarChart3,
  cars: Car,
  electronics: MonitorSmartphone,
  categories: Tags,
  orders: ShoppingBag,
  preorders: CalendarClock,
  customers: Users,
  payments: CreditCard,
  shipments: Truck,
  coupons: TicketPercent,
  tickets: LifeBuoy,
  reviews: Star,
  content: FileText,
  notifications: Bell,
  staff: ShieldCheck,
  settings: Settings,
  activity: ScrollText,
};

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ nav, onNavigate }: { nav: AdminNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {nav.map((item) => {
        const Icon = ICONS[item.icon] ?? Activity;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
              active
                ? "bg-brand-red text-white shadow-soft"
                : "text-navy-200 hover:bg-navy-800 hover:text-white"
            )}
          >
            <Icon className="h-4.5 w-4.5 h-[18px] w-[18px] shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-red text-white">
        <Car className="h-5 w-5" />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-base font-bold text-white">
          Chase Autos and Logistics
        </span>
        <span className="block text-[11px] font-medium uppercase tracking-widest text-navy-300">
          Admin Console
        </span>
      </span>
    </div>
  );
}

export function AdminSidebar({
  nav,
  open,
  onClose,
}: {
  nav: AdminNavItem[];
  open: boolean;
  onClose: () => void;
}) {
  if (nav.length === 0) {
    return (
      <>
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-navy-deep lg:flex">
          <Brand />
          <div className="px-5 py-6">
            <p className="rounded-xl bg-navy-800/60 p-4 text-sm text-navy-300">
              Your account has no module permissions yet. Contact a super
              administrator to request access.
            </p>
          </div>
        </aside>
        {open && (
          <MobileDrawer onClose={onClose}>
            <Brand />
          </MobileDrawer>
        )}
      </>
    );
  }

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col overflow-y-auto bg-navy-deep lg:flex scrollbar-thin">
        <Brand />
        <NavLinks nav={nav} />
        <div className="px-5 py-5 text-[11px] text-navy-500">
          © {new Date().getFullYear()} Chase Autos and Logistics
        </div>
      </aside>

      {open && (
        <MobileDrawer onClose={onClose}>
          <Brand />
          <NavLinks nav={nav} onNavigate={onClose} />
        </MobileDrawer>
      )}
    </>
  );
}

function MobileDrawer({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm"
        aria-label="Close navigation"
        onClick={onClose}
      />
      <aside className="relative z-10 flex h-full w-72 max-w-[85%] flex-col overflow-y-auto bg-navy-deep shadow-strong scrollbar-thin">
        <button
          onClick={onClose}
          className="absolute right-3 top-4 rounded-lg p-1.5 text-navy-300 transition hover:bg-navy-800 hover:text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
        {children}
      </aside>
    </div>
  );
}
