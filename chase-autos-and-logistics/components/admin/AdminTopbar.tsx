"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, ExternalLink, LogOut, Menu } from "lucide-react";
import { apiFetch } from "@/lib/client";
import { cn, initials, formatDateTime, truncate } from "@/lib/utils";
import type { NotificationDTO } from "./types";

export interface TopbarAdmin {
  fullName: string;
  email: string;
  role: string;
  roleLabel: string;
}

export function AdminTopbar({
  admin,
  onMenu,
}: {
  admin: TopbarAdmin;
  onMenu: () => void;
}) {
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationDTO[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [loggingOutMenu, setLoggingOutMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ items: NotificationDTO[]; unread: number }>("/api/notifications")
      .then((data) => {
        if (!active) return;
        setNotifications(data.items ?? []);
        setUnread(data.unread ?? 0);
      })
      .catch(() => {
        /* notifications are best-effort */
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
        setLoggingOutMenu(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function markAllRead() {
    try {
      await apiFetch("/api/notifications", { method: "PATCH" });
      setUnread(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      /* ignore */
    }
  }

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenu}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-navy-700 transition hover:bg-navy-50 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-navy-900">
              Welcome back, {admin.fullName.split(" ")[0]}
            </p>
            <p className="text-xs text-navy-400">{admin.roleLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            href="/"
            target="_blank"
            className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-navy-600 transition hover:bg-navy-50 hover:text-navy-900 sm:flex"
          >
            <ExternalLink className="h-4 w-4" />
            View site
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setOpen((v) => !v)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-navy-700 transition hover:bg-navy-50"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-red px-1 text-[10px] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-80 origin-top-right overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-strong animate-fade-in">
                <div className="flex items-center justify-between border-b border-navy-100 px-4 py-3">
                  <p className="text-sm font-semibold text-navy-900">
                    Notifications
                  </p>
                  {unread > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs font-semibold text-brand-red transition hover:text-brand-redDark"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto scrollbar-thin">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-navy-400">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.slice(0, 6).map((item) => (
                      <div
                        key={item._id}
                        className={cn(
                          "border-b border-navy-50 px-4 py-3 last:border-0",
                          !item.read && "bg-navy-50/60"
                        )}
                      >
                        <p className="text-sm font-medium text-navy-900">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-navy-500">
                          {truncate(item.message, 90)}
                        </p>
                        <p className="mt-1 text-[11px] text-navy-400">
                          {formatDateTime(item.createdAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
                <Link
                  href="/admin/notifications"
                  onClick={() => setOpen(false)}
                  className="block border-t border-navy-100 bg-navy-50 px-4 py-3 text-center text-xs font-semibold text-navy-700 transition hover:bg-navy-100"
                >
                  View all notifications
                </Link>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setLoggingOutMenu((v) => !v)}
              className="flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2 transition hover:bg-navy-50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                {initials(admin.fullName)}
              </span>
              <span className="hidden text-left leading-tight md:block">
                <span className="block text-sm font-semibold text-navy-900">
                  {admin.fullName}
                </span>
                <span className="block text-[11px] text-navy-400">
                  {admin.roleLabel}
                </span>
              </span>
            </button>

            {loggingOutMenu && (
              <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-strong animate-fade-in">
                <div className="border-b border-navy-100 px-4 py-3">
                  <p className="truncate text-sm font-semibold text-navy-900">
                    {admin.fullName}
                  </p>
                  <p className="truncate text-xs text-navy-400">{admin.email}</p>
                </div>
                <button
                  onClick={logout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-2.5 px-4 py-3 text-sm font-medium text-navy-700 transition hover:bg-navy-50 hover:text-brand-red"
                >
                  <LogOut className="h-4 w-4" />
                  {loggingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
