import { connectDB, isDbConfigured } from "@/lib/db";
import { ActivityLog } from "@/models/ActivityLog";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";
import { AdminPageHeader } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/utils";
import { toDTOList, type ActivityDTO } from "@/components/admin/types";

export const dynamic = "force-dynamic";

const MODULES = [
  "cars",
  "electronics",
  "categories",
  "orders",
  "preorders",
  "customers",
  "payments",
  "shipments",
  "coupons",
  "tickets",
  "reviews",
  "content",
  "settings",
  "staff",
  "notifications",
];

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const value = (key: string) =>
    typeof sp[key] === "string" ? (sp[key] as string) : "";

  const page = Math.max(1, Number(value("page") || 1));
  const module = value("module");
  const q = value("q");

  let items: ActivityDTO[] = [];
  let pages = 1;
  let total = 0;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const query: Record<string, unknown> = {};
      if (module) query.module = module;
      if (q) {
        const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query.$or = [{ description: rx }, { actorName: rx }, { action: rx }];
      }

      const [docs, count] = await Promise.all([
        ActivityLog.find(query)
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .lean(),
        ActivityLog.countDocuments(query),
      ]);
      items = toDTOList<ActivityDTO>(docs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
      total = count;
    } catch {
      items = [];
    }
  }

  const buildHref = (next: number) => {
    const params = new URLSearchParams();
    if (module) params.set("module", module);
    if (q) params.set("q", q);
    params.set("page", String(next));
    return `/admin/activity?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Activity Log"
        description="A complete audit trail of administrative actions."
      />

      <AdminFilters
        basePath="/admin/activity"
        initialValues={{ module, q }}
        fields={[
          { name: "q", type: "search", placeholder: "Search description, actor or action" },
          {
            name: "module",
            label: "Module",
            type: "select",
            options: MODULES.map((m) => ({
              value: m,
              label: m.charAt(0).toUpperCase() + m.slice(1),
            })),
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No activity found"
          message="Administrative actions will be recorded here."
        />
      ) : (
        <>
          <p className="mb-3 text-xs text-navy-400">
            {total} {total === 1 ? "entry" : "entries"}
          </p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Module</th>
                  <th>Description</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {items.map((entry) => (
                  <tr key={entry._id}>
                    <td>
                      <p className="font-medium text-navy-900">
                        {entry.actorName}
                      </p>
                      <p className="text-xs capitalize text-navy-400">
                        {entry.actorRole?.replace(/_/g, " ")}
                      </p>
                    </td>
                    <td className="font-mono text-xs text-navy-600">
                      {entry.action}
                    </td>
                    <td>
                      <Badge tone="neutral">{entry.module}</Badge>
                    </td>
                    <td className="text-navy-600">{entry.description}</td>
                    <td className="whitespace-nowrap text-navy-500">
                      {formatDateTime(entry.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
