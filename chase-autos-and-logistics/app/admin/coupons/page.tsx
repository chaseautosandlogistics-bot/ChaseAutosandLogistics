import { connectDB, isDbConfigured } from "@/lib/db";
import { Coupon } from "@/models/Coupon";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { CouponsManager } from "@/components/admin/CouponsManager";
import { toDTOList, type CouponDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number((sp.page as string) || 1));

  let items: CouponDTO[] = [];
  let pages = 1;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const [docs, count] = await Promise.all([
        Coupon.find()
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        Coupon.countDocuments(),
      ]);
      items = toDTOList<CouponDTO>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
    } catch {
      items = [];
    }
  }

  const buildHref = (next: number) => `/admin/coupons?page=${next}`;

  return (
    <div>
      <AdminPageHeader
        title="Coupons"
        description="Create and manage discount codes for the storefront."
      />

      {items.length === 0 ? (
        <EmptyState
          title="No coupons yet"
          message="Create your first discount code to drive sales."
        />
      ) : (
        <>
          <CouponsManager coupons={items} />
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
