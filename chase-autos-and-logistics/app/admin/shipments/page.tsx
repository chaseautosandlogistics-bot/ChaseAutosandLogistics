import { connectDB, isDbConfigured } from "@/lib/db";
import { Shipment } from "@/models/Shipment";
import { Order } from "@/models/Order";
import { ADMIN_PAGE_SIZE } from "@/lib/constants";
import { AdminPageHeader, StatTiles } from "@/components/admin/AdminUI";
import { AdminFilters } from "@/components/admin/AdminFilters";
import { Pagination, EmptyState } from "@/components/ui/Pagination";
import {
  ShipmentsManager,
  type ShipmentOrderOption,
} from "@/components/admin/ShipmentsManager";
import { formatNumber } from "@/lib/utils";
import {
  SHIPMENT_STATUSES,
  SHIPMENT_STATUS_LABELS,
  toDTOList,
  type ShipmentDTO,
} from "@/components/admin/types";

export const dynamic = "force-dynamic";

export default async function AdminShipmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const value = (key: string) =>
    typeof sp[key] === "string" ? (sp[key] as string) : "";

  const page = Math.max(1, Number(value("page") || 1));
  const status = value("status");

  let items: ShipmentDTO[] = [];
  let orders: ShipmentOrderOption[] = [];
  let pages = 1;
  let total = 0;
  let inTransit = 0;
  let delivered = 0;

  if (isDbConfigured()) {
    try {
      await connectDB();
      const query: Record<string, unknown> = {};
      if (status) query.status = status;

      const [docs, count, transit, done, orderDocs] = await Promise.all([
        Shipment.find(query)
          .sort({ createdAt: -1 })
          .skip((page - 1) * ADMIN_PAGE_SIZE)
          .limit(ADMIN_PAGE_SIZE)
          .populate("order", "orderNumber customer total")
          .lean(),
        Shipment.countDocuments(query),
        Shipment.countDocuments({
          status: { $in: ["in_transit", "out_for_delivery"] },
        }),
        Shipment.countDocuments({ status: "delivered" }),
        Order.find({
          status: { $in: ["confirmed", "processing", "awaiting_shipment"] },
        })
          .select("orderNumber customer")
          .sort({ createdAt: -1 })
          .limit(100)
          .lean(),
      ]);
      items = toDTOList<ShipmentDTO>(docs);
      orders = toDTOList<ShipmentOrderOption>(orderDocs);
      pages = Math.ceil(count / ADMIN_PAGE_SIZE) || 1;
      total = count;
      inTransit = transit;
      delivered = done;
    } catch {
      items = [];
      orders = [];
    }
  }

  const buildHref = (next: number) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    params.set("page", String(next));
    return `/admin/shipments?${params.toString()}`;
  };

  return (
    <div>
      <AdminPageHeader
        title="Shipments"
        description="Create shipments and track deliveries across carriers."
      />

      <StatTiles
        items={[
          { label: "Total shipments", value: formatNumber(total) },
          { label: "In transit", value: formatNumber(inTransit) },
          { label: "Delivered", value: formatNumber(delivered) },
        ]}
      />

      <AdminFilters
        basePath="/admin/shipments"
        initialValues={{ status }}
        fields={[
          {
            name: "status",
            label: "Status",
            type: "select",
            options: SHIPMENT_STATUSES.map((s) => ({
              value: s,
              label: SHIPMENT_STATUS_LABELS[s] ?? s,
            })),
          },
        ]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No shipments yet"
          message="Create a shipment for a confirmed order to get started."
        />
      ) : (
        <>
          <ShipmentsManager shipments={items} orders={orders} />
          <Pagination page={page} pages={pages} buildHref={buildHref} />
        </>
      )}
    </div>
  );
}
