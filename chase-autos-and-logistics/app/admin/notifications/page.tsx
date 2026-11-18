import Link from "next/link";
import { connectDB, isDbConfigured } from "@/lib/db";
import { Notification } from "@/models/Notification";
import { AdminPageHeader, AdminPanel } from "@/components/admin/AdminUI";
import { EmptyState } from "@/components/ui/Pagination";
import { Badge } from "@/components/ui/Badge";
import { BroadcastForm } from "@/components/admin/BroadcastForm";
import { formatDateTime } from "@/lib/utils";
import { toDTOList, type NotificationDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  let items: NotificationDTO[] = [];

  if (isDbConfigured()) {
    try {
      await connectDB();
      const docs = await Notification.find({ recipientType: "staff" })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean();
      items = toDTOList<NotificationDTO>(docs);
    } catch {
      items = [];
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Notifications"
        description="Broadcast announcements and review recent staff notifications."
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-1">
          <BroadcastForm />
        </div>

        <AdminPanel
          title="Recent notifications"
          description="Latest 30 staff notifications"
          className="xl:col-span-2"
        >
          {items.length === 0 ? (
            <EmptyState
              title="No notifications yet"
              message="Broadcasts and system notifications will appear here."
            />
          ) : (
            <ul className="space-y-3">
              {items.map((notification) => (
                <li
                  key={notification._id}
                  className="rounded-xl border border-navy-100 bg-white p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-navy-900">
                      {notification.title}
                    </p>
                    <Badge tone={notification.read ? "neutral" : "info"}>
                      {notification.type}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-navy-600">
                    {notification.message}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 text-xs text-navy-400">
                    <span>{formatDateTime(notification.createdAt)}</span>
                    {notification.link && (
                      <Link
                        href={notification.link}
                        className="font-semibold text-brand-red hover:text-brand-redDark"
                      >
                        Open
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </AdminPanel>
      </div>
    </div>
  );
}
