import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok, parsePagination } from "@/lib/api";
import { getSession } from "@/lib/session";
import { Notification } from "@/models/Notification";

async function recipient() {
  const session = await getSession();
  if (!session) return null;
  return {
    id: session.sub,
    type: session.kind === "staff" ? "staff" : ("customer" as const),
  };
}

export async function GET(request: Request) {
  try {
    const who = await recipient();
    if (!who) return fail("Authentication required.", 401);

    await connectDB();
    const { limit } = parsePagination(request.url, 20);

    const [items, unread] = await Promise.all([
      Notification.find({ recipient: who.id, recipientType: who.type })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean(),
      Notification.countDocuments({
        recipient: who.id,
        recipientType: who.type,
        read: false,
      }),
    ]);

    return ok({ items, unread });
  } catch (error) {
    return handleApiError(error);
  }
}

/** Mark all notifications as read. */
export async function PATCH() {
  try {
    const who = await recipient();
    if (!who) return fail("Authentication required.", 401);

    await connectDB();
    await Notification.updateMany(
      { recipient: who.id, recipientType: who.type, read: false },
      { read: true }
    );

    return ok({ updated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
