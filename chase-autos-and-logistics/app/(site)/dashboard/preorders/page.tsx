import Link from "next/link";
import { Zap } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Preorder } from "@/models/Preorder";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState, Pagination } from "@/components/ui/Pagination";
import { formatDate, formatNaira } from "@/lib/utils";

const PAGE_SIZE = 10;

export default async function PreordersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1) || 1);

  await connectDB();
  const [preorders, total] = await Promise.all([
    Preorder.find({ user: user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Preorder.countDocuments({ user: user._id }),
  ]);

  const pages = Math.ceil(total / PAGE_SIZE) || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-navy-900">
            My preorders
          </h2>
          <p className="mt-1 text-sm text-navy-500">
            Reserve products ahead of time and pay a deposit to lock in your
            order.
          </p>
        </div>
        <Link href="/cars" className="btn-outline !py-2.5">
          Find something to preorder
        </Link>
      </div>

      {preorders.length === 0 ? (
        <EmptyState
          title="No preorders yet"
          message="Preorder a vehicle or gadget that's coming soon and it will appear here."
          icon={Zap}
          action={
            <Link href="/cars" className="btn-navy">
              Browse products
            </Link>
          }
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {preorders.map((preorder) => (
                  <tr key={preorder._id.toString()}>
                    <td className="font-semibold text-navy-900">
                      {preorder.reference}
                    </td>
                    <td className="max-w-[220px] truncate">
                      {preorder.productName}
                    </td>
                    <td>{formatDate(preorder.createdAt)}</td>
                    <td className="font-semibold">
                      {formatNaira(preorder.totalPrice)}
                    </td>
                    <td>
                      {formatNaira(preorder.amountPaid)}
                      {preorder.outstandingBalance > 0 && (
                        <span className="ml-1 text-xs text-navy-400">
                          / {formatNaira(preorder.totalPrice)}
                        </span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={preorder.status} />
                    </td>
                    <td className="text-right">
                      <Link
                        href={`/dashboard/preorders/${preorder._id}`}
                        className="font-semibold text-brand-red transition hover:text-brand-redDark"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            pages={pages}
            buildHref={(target) => `/dashboard/preorders?page=${target}`}
          />
        </>
      )}
    </div>
  );
}
