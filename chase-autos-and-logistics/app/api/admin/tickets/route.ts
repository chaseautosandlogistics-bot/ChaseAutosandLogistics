import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS, TICKET_STATUSES, type TicketStatus } from "@/lib/constants";
import { SupportTicket } from "@/models/SupportTicket";
import { createNotification } from "@/services/notifications";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.TICKETS);
    await connectDB();
    const { page, limit, skip, params } = parsePagination(request.url, 15);

    const query: Record<string, unknown> = {};
    const q = params.get("q");
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ ticketNumber: rx }, { subject: rx }, { email: rx }, { name: rx }];
    }
    const status = params.get("status");
    const priority = params.get("priority");
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const [items, total, open, urgent] = await Promise.all([
      SupportTicket.find(query)
        .sort({ lastReplyAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      SupportTicket.countDocuments(query),
      SupportTicket.countDocuments({ status: { $in: ["open", "in_progress"] } }),
      SupportTicket.countDocuments({ priority: "urgent", status: { $nin: ["resolved", "closed"] } }),
    ]);

    return ok({
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1,
      open,
      urgent,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin(PERMISSIONS.TICKETS);
    const body = (await request.json()) as {
      id?: string;
      status?: TicketStatus;
      priority?: "low" | "medium" | "high" | "urgent";
      reply?: string;
      assignedTo?: string;
    };
    if (!body.id || !mongoose.isValidObjectId(body.id)) {
      return fail("A valid ticket is required.", 400);
    }
    if (body.status && !TICKET_STATUSES.includes(body.status)) {
      return fail("Invalid ticket status.", 400);
    }

    await connectDB();
    const ticket = await SupportTicket.findById(body.id);
    if (!ticket) return fail("Ticket not found.", 404);

    if (body.status) ticket.status = body.status;
    if (body.priority) ticket.priority = body.priority;
    if (body.assignedTo) ticket.assignedTo = new mongoose.Types.ObjectId(body.assignedTo);

    if (body.reply && body.reply.trim()) {
      ticket.messages.push({
        author: admin._id,
        authorName: admin.fullName,
        authorType: "staff",
        message: body.reply.trim(),
        createdAt: new Date(),
      } as never);
      ticket.lastReplyAt = new Date();
      if (!body.status) ticket.status = "awaiting_customer";

      if (ticket.user) {
        await createNotification({
          recipient: ticket.user.toString(),
          title: "Support reply",
          message: `Support replied to ticket ${ticket.ticketNumber}.`,
          type: "ticket",
          link: `/dashboard/tickets/${ticket._id}`,
        });
      }
    }

    await ticket.save();

    await logActivity({
      actor: admin._id.toString(),
      actorName: admin.fullName,
      actorRole: admin.role,
      action: "ticket.update",
      module: "tickets",
      description: `Updated ticket ${ticket.ticketNumber}`,
      targetId: body.id,
    });

    return ok(ticket);
  } catch (error) {
    return handleApiError(error);
  }
}
