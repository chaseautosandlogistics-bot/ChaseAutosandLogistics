import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { SupportTicket } from "@/models/SupportTicket";
import { notifyAllStaff } from "@/services/notifications";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return fail("Ticket not found.", 404);

    await connectDB();
    const ticket = await SupportTicket.findOne({
      _id: id,
      user: user._id,
    }).lean();
    if (!ticket) return fail("Ticket not found.", 404);

    return ok(ticket);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const { message } = (await request.json()) as { message?: string };
    if (!message || message.trim().length < 2) {
      return fail("Please enter a message.", 400);
    }

    await connectDB();
    const ticket = await SupportTicket.findOne({ _id: id, user: user._id });
    if (!ticket) return fail("Ticket not found.", 404);
    if (ticket.status === "closed") {
      return fail("This ticket has been closed. Please open a new one.", 400);
    }

    ticket.messages.push({
      author: user._id,
      authorName: user.fullName,
      authorType: "customer",
      message: message.trim(),
      createdAt: new Date(),
    } as never);
    ticket.status = "open";
    ticket.lastReplyAt = new Date();
    await ticket.save();

    await notifyAllStaff({
      title: "Ticket reply",
      message: `${user.fullName} replied to ticket ${ticket.ticketNumber}.`,
      type: "ticket",
      link: `/admin/tickets/${ticket._id}`,
    });

    return ok(ticket);
  } catch (error) {
    return handleApiError(error);
  }
}
