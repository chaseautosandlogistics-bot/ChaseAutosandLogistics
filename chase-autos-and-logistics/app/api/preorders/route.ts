import { connectDB } from "@/lib/db";
import { handleApiError, ok, parsePagination } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { preorderSchema } from "@/lib/validators";
import { Preorder } from "@/models/Preorder";
import { createPreorder } from "@/services/preorders";
import { getSettingsSafe } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    await connectDB();
    const { page, limit, skip } = parsePagination(request.url, 10);

    const [items, total] = await Promise.all([
      Preorder.find({ user: user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Preorder.countDocuments({ user: user._id }),
    ]);

    return ok({ items, total, page, limit, pages: Math.ceil(total / limit) || 1 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const data = preorderSchema.parse(await request.json());
    const settings = await getSettingsSafe();

    const preorder = await createPreorder(
      user,
      data,
      settings.preorderDepositPercent
    );

    return ok(
      {
        id: preorder._id.toString(),
        reference: preorder.reference,
        depositAmount: preorder.depositAmount,
        totalPrice: preorder.totalPrice,
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
