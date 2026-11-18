"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  CheckCheck,
  CreditCard,
  LifeBuoy,
  Package,
  Trash2,
  Truck,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Pagination";
import { useToast } from "@/components/providers/ToastProvider";
import { apiFetch } from "@/lib/client";
import { cn, formatDateTime } from "@/lib/utils";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  order: Package,
  preorder: Zap,
  payment: CreditCard,
  ticket: LifeBuoy,
  shipment: Truck,
  system: Bell,
};

export function NotificationsList({
  initialItems,
}: {
  initialItems: NotificationItem[];
}) {
  const [items, setItems] = useState<NotificationItem[]>(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const toast = useToast();
  const router = useRouter();

  const unread = items.filter((item) => !item.read).length;

  async function markAllRead() {
    setMarkingAll(true);
    try {
      await apiFetch("/api/notifications", { method: "PATCH" });
      setItems((prev) => prev.map((item) => ({ ...item, read: true })));
      toast.success("All notifications marked as read.");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setMarkingAll(false);
    }
  }

  async function markRead(id: string) {
    setBusyId(id);
    try {
      await apiFetch(`/api/notifications/${id}`, { method: "PATCH" });
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, read: true } : item))
      );
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    try {
      await apiFetch(`/api/notifications/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success("Notification removed.");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="No notifications yet"
        message="Updates about your orders, payments and preorders will appear here."
        icon={Bell}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-navy-500">
          <span className="font-semibold text-navy-900">{unread}</span> unread of{" "}
          {items.length}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={markAllRead}
          loading={markingAll}
          disabled={unread === 0}
        >
          <CheckCheck className="h-4 w-4" /> Mark all as read
        </Button>
      </div>

      <ul className="space-y-3">
        {items.map((item) => {
          const Icon = ICONS[item.type] || Bell;
          return (
            <li
              key={item.id}
              className={cn(
                "card flex items-start gap-4 p-4 transition",
                !item.read && "border-l-4 border-l-brand-red bg-navy-50/60"
              )}
            >
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  item.read ? "bg-navy-100 text-navy-500" : "bg-navy text-white"
                )}
              >
                <Icon className="h-5 w-5" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-navy-900">{item.title}</h3>
                  {!item.read && (
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-red" />
                  )}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-navy-500">
                  {item.message}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="text-xs text-navy-400">
                    {formatDateTime(item.createdAt)}
                  </span>
                  {item.link && (
                    <Link
                      href={item.link}
                      className="text-xs font-semibold text-brand-red transition hover:text-brand-redDark"
                    >
                      View details
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {!item.read && (
                  <button
                    type="button"
                    onClick={() => markRead(item.id)}
                    disabled={busyId === item.id}
                    className="rounded-lg p-1.5 text-navy-400 transition hover:bg-navy-100 hover:text-navy-900 disabled:opacity-50"
                    aria-label="Mark as read"
                    title="Mark as read"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  disabled={busyId === item.id}
                  className="rounded-lg p-1.5 text-navy-400 transition hover:bg-red-50 hover:text-brand-red disabled:opacity-50"
                  aria-label="Delete notification"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
