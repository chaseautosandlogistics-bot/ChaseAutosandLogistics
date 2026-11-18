"use client";

import { useState } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopbar, type TopbarAdmin } from "./AdminTopbar";
import type { AdminNavItem } from "./types";

export function AdminShell({
  nav,
  admin,
  children,
}: {
  nav: AdminNavItem[];
  admin: TopbarAdmin;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-brand-light">
      <AdminSidebar nav={nav} open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-72">
        <AdminTopbar admin={admin} onMenu={() => setOpen(true)} />
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
