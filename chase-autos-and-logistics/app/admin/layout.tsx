import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin, getCurrentSession } from "@/lib/auth";
import { resolvePermissions } from "@/lib/session";
import { PERMISSIONS, ROLE_LABELS, type Permission } from "@/lib/constants";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { AdminShell } from "@/components/admin/AdminShell";
import type { AdminNavItem } from "@/components/admin/types";
import { ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "Manage inventory, orders, customers and settings.",
};

export const dynamic = "force-dynamic";

const NAV: AdminNavItem[] = [
  { href: "/admin", label: "Overview", icon: "dashboard", permission: PERMISSIONS.DASHBOARD },
  { href: "/admin/reports", label: "Reports", icon: "reports", permission: PERMISSIONS.REPORTS },
  { href: "/admin/cars", label: "Vehicles", icon: "cars", permission: PERMISSIONS.CARS },
  { href: "/admin/electronics", label: "Electronics", icon: "electronics", permission: PERMISSIONS.ELECTRONICS },
  { href: "/admin/categories", label: "Categories", icon: "categories", permission: PERMISSIONS.CATEGORIES },
  { href: "/admin/orders", label: "Orders", icon: "orders", permission: PERMISSIONS.ORDERS },
  { href: "/admin/preorders", label: "Preorders", icon: "preorders", permission: PERMISSIONS.PREORDERS },
  { href: "/admin/customers", label: "Customers", icon: "customers", permission: PERMISSIONS.CUSTOMERS },
  { href: "/admin/payments", label: "Payments", icon: "payments", permission: PERMISSIONS.PAYMENTS },
  { href: "/admin/shipments", label: "Shipments", icon: "shipments", permission: PERMISSIONS.SHIPMENTS },
  { href: "/admin/coupons", label: "Coupons", icon: "coupons", permission: PERMISSIONS.ORDERS },
  { href: "/admin/tickets", label: "Support Tickets", icon: "tickets", permission: PERMISSIONS.TICKETS },
  { href: "/admin/reviews", label: "Reviews", icon: "reviews", permission: PERMISSIONS.REVIEWS },
  { href: "/admin/content", label: "Content", icon: "content", permission: PERMISSIONS.CONTENT },
  { href: "/admin/notifications", label: "Notifications", icon: "notifications", permission: PERMISSIONS.NOTIFICATIONS },
  { href: "/admin/staff", label: "Staff", icon: "staff", permission: PERMISSIONS.STAFF },
  { href: "/admin/settings", label: "Settings", icon: "settings", permission: PERMISSIONS.SETTINGS },
  { href: "/admin/activity", label: "Activity Log", icon: "activity", permission: PERMISSIONS.ACTIVITY },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  // Authenticated non-staff accounts (customers) are denied the admin console.
  if (session.kind !== "staff") redirect("/dashboard");

  const admin = await getCurrentAdmin();
  if (!admin) redirect("/login");

  const permissions = resolvePermissions(
    admin.role,
    admin.permissions as Permission[] | undefined
  );
  const nav = NAV.filter((item) => permissions.includes(item.permission as Permission));

  return (
    <ToastProvider>
      <AdminShell
        nav={nav}
        admin={{
          fullName: admin.fullName,
          email: admin.email,
          role: admin.role,
          roleLabel: ROLE_LABELS[admin.role] ?? admin.role,
        }}
      >
        {permissions.length === 0 ? <NoAccessPanel /> : children}
      </AdminShell>
    </ToastProvider>
  );
}

function NoAccessPanel() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50">
        <ShieldAlert className="h-6 w-6 text-amber-600" />
      </div>
      <h1 className="font-display text-xl font-bold text-navy-900">
        No admin access yet
      </h1>
      <p className="mt-2 max-w-md text-sm text-navy-500">
        Your staff account does not have any module permissions assigned.
        Please contact a super administrator to grant you access to the modules
        you need.
      </p>
    </div>
  );
}
