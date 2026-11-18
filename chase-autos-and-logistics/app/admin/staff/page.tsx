import { connectDB, isDbConfigured } from "@/lib/db";
import { Admin } from "@/models/Admin";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { StaffManager } from "@/components/admin/StaffManager";
import { toDTOList, type StaffDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number((sp.page as string) || 1));

  let items: StaffDTO[] = [];
  let pages = 1;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const [docs, count] = await Promise.all([
        Admin.find()
          .select("-password")
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        Admin.countDocuments(),
      ]);
      items = toDTOList<StaffDTO>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
    } catch {
      items = [];
    }
  }

  const buildHref = (next: number) => `/admin/staff?page=${next}`;

  return (
    <div>
      <AdminPageHeader
        title="Staff"
        description="Manage administrator accounts, roles and module permissions."
      />

      {items.length === 0 ? (
        <EmptyState
          title="No staff accounts"
          message="Invite your team by creating administrator accounts."
        />
      ) : (
        <>
          <StaffManager staff={items} />
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
