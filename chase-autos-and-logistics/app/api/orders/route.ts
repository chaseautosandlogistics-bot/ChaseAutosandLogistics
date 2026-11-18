import { connectDB } from "@/lib/db";
import { handleApiError, ok, parsePagination } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validators";
import { Order } from "@/models/Order";
import { createOrderFromCart } from "@/services/orders";
import { getSettingsSafe } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    await connectDB();
    const { page, limit, skip } = parsePagination(request.url, 10);

    const [items, total] = await Promise.all([
      Order.find({ user: user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments({ user: user._id }),
    ]);

    return ok({ items, total, page, limit, pages: Math.ceil(total / limit) || 1 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = checkoutSchema.parse(await request.json());
    const settings = await getSettingsSafe();

    const order = await createOrderFromCart(user, data, {
      deliveryFee: settings.deliveryFee,
      freeDeliveryThreshold: settings.freeDeliveryThreshold,
      preorderDepositPercent: settings.preorderDepositPercent,
    });

    return ok(
      {
        id: order._id.toString(),
        orderNumber: order.orderNumber,
        total: order.total,
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
