import Link from "next/link";
import { Car, Monitor } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Notification } from "@/models/Notification";
import { initials } from "@/lib/utils";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  await connectDB();
  const unreadNotifications = await Notification.countDocuments({
    recipient: user._id,
    recipientType: "customer",
    read: false,
  });

  return (
    <div className="bg-brand-light/60">
      <div className="container-page py-8 lg:py-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-lg font-bold text-white">
              {initials(user.fullName)}
            </span>
            <div>
              <p className="text-sm text-navy-400">Welcome back,</p>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                {user.fullName}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/cars" className="btn-outline !py-2.5">
              <Car className="h-4 w-4" /> Browse cars
            </Link>
            <Link href="/electronics" className="btn-outline !py-2.5">
              <Monitor className="h-4 w-4" /> Electronics
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
          <DashboardSidebar unreadCount={unreadNotifications} />
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
