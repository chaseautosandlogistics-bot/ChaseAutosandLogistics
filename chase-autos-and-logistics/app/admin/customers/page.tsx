import { connectDB, isDbConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";
import { AdminPageHeader, StatTiles } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { ExportButton } from "@/components/admin/ExportButton";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { CustomersTable } from "@/components/admin/CustomersTable";
import { formatDate, formatNumber } from "@/lib/utils";
import { toDTOList, type CustomerSummaryDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const value = (key: string) =>
    typeof sp[key] === "string" ? (sp[key] as string) : "";

  const page = Math.max(1, Number(value("page") || 1));
  const q = value("q");
  const status = value("status");

  let items: CustomerSummaryDTO[] = [];
  let pages = 1;
  let active = 0;
  let suspended = 0;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const query: Record<string, unknown> = { role: "customer" };
      if (q) {
        const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query.$or = [{ fullName: rx }, { email: rx }, { phone: rx }];
      }
      if (status) query.status = status;

      const [docs, count, activeCount, suspendedCount] = await Promise.all([
        User.find(query)
          .select("-password")
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        User.countDocuments(query),
        User.countDocuments({ role: "customer", status: "active" }),
        User.countDocuments({ role: "customer", status: "suspended" }),
      ]);
      items = toDTOList<CustomerSummaryDTO>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
      active = activeCount;
      suspended = suspendedCount;
    } catch {
      items = [];
    }
  }

  const exportRows = items.map((customer) => ({
    Name: customer.fullName,
    Email: customer.email,
    Phone: customer.phone,
    Status: customer.status,
    "Email verified": customer.emailVerified ? "Yes" : "No",
    Registered: formatDate(customer.createdAt),
  }));

  const buildHref = (next: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    params.set("page", String(next));
    return `/admin/customers?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Customers"
        description="View customer accounts, purchase history and account status."
        actions={
          <ExportButton rows={exportRows} filename="chase-autos-and-logistics-customers" />
        }
      />

      <StatTiles
        items={[
          { label: "Total customers", value: formatNumber(active + suspended) },
          { label: "Active", value: formatNumber(active) },
          { label: "Suspended", value: formatNumber(suspended) },
        ]}
      />

      <AdminFilters
        basePath="/admin/customers"
        initialValues={{ q, status }}
        fields={[
          { name: "q", type: "search", placeholder: "Name, email or phone" },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { value: "active", label: "Active" },
              { value: "suspended", label: "Suspended" },
            ],
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No customers found"
          message="Customers who register on the storefront will appear here."
        />
      ) : (
        <>
          <CustomersTable customers={items} />
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
