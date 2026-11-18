import Link from "next/link";
import { PackageX } from "lucide-react";

export default function OrderNotFound() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-navy-50/50 px-6 py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-soft">
        <PackageX className="h-6 w-6 text-navy-400" />
      </div>
      <h2 className="text-lg font-semibold text-navy-900">Order not found</h2>
      <p className="mt-1 max-w-md text-sm text-navy-500">
        We couldn&apos;t find this order. It may have been removed, or the link
        may be incorrect.
      </p>
      <Link href="/dashboard/orders" className="btn-navy mt-6">
        Back to my orders
      </Link>
    </div>
  );
}
