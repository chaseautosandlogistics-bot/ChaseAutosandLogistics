import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Notification } from "@/models/Notification";
import {
  NotificationsList,
  type NotificationItem,
} from "@/components/dashboard/NotificationsList";

export default async function NotificationsPage() {
  const user = await requireUser();
  await connectDB();
  const notifications = await Notification.find({
    recipient: user._id,
    recipientType: "customer",
  })
    .sort({ createdAt: -1 })
    .lean();

  const items: NotificationItem[] = notifications.map((notification) => ({
    id: notification._id.toString(),
    title: notification.title,
    message: notification.message,
    type: notification.type,
    link: notification.link,
    read: notification.read,
    createdAt: new Date(notification.createdAt).toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-navy-900">
          Notifications
        </h2>
        <p className="mt-1 text-sm text-navy-500">
          Updates on your orders, payments, preorders and support tickets.
        </p>
      </div>

      <NotificationsList initialItems={items} />
    </div>
  );
}
