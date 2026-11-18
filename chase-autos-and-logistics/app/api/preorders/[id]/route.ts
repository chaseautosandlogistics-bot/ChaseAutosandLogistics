import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getPreorderForUser } from "@/services/preorders";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const preorder = await getPreorderForUser(id, user._id.toString());
    if (!preorder) return fail("Preorder not found.", 404);
    return ok(preorder);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const { reason } = (await request.json()) as { reason?: string };

    await connectDB();
    const preorder = await getPreorderForUser(id, user._id.toString());
    if (!preorder) return fail("Preorder not found.", 404);

    if (["shipped", "delivered", "cancelled", "refunded"].includes(preorder.status)) {
      return fail("This preorder can no longer be cancelled.", 400);
    }
    if (preorder.cancellationRequested) {
      return fail("A cancellation request has already been submitted.", 409);
    }

    preorder.cancellationRequested = true;
    preorder.cancellationReason = reason;
    await preorder.save();

    return ok(preorder);
  } catch (error) {
    return handleApiError(error);
  }
}
