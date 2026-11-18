import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok, parsePagination } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { ticketSchema } from "@/lib/validators";
import { SupportTicket } from "@/models/SupportTicket";
import { User } from "@/models/User";
import { generateReference } from "@/lib/utils";
import { notifyAllStaff } from "@/services/notifications";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { SITE } from "@/lib/constants";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    await connectDB();
    const { page, limit, skip } = parsePagination(request.url, 10);

    const [items, total] = await Promise.all([
      SupportTicket.find({ user: user._id })
        .sort({ lastReplyAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      SupportTicket.countDocuments({ user: user._id }),
    ]);

    return ok({ items, total, page, limit, pages: Math.ceil(total / limit) || 1 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const data = ticketSchema.parse(await request.json());
    const session = await getSession();

    await connectDB();

    let userId: mongoose.Types.ObjectId | undefined;
    let authorId = new mongoose.Types.ObjectId();
    let name = data.name;
    let email = data.email;
    let phone = data.phone;

    if (session?.kind === "customer") {
      const user = await User.findById(session.sub);
      if (user) {
        userId = user._id;
        authorId = user._id;
        name = user.fullName;
        email = user.email;
        phone = user.phone;
      }
    }

    if (!name || !email) {
      return fail("Please provide your name and email address.", 400);
    }

    const ticket = await SupportTicket.create({
      ticketNumber: generateReference("CA-TKT"),
      user: userId,
      name,
      email,
      phone,
      order: data.orderId || undefined,
      subject: data.subject,
      category: data.category,
      priority: data.priority,
      status: "open",
      messages: [
        {
          author: authorId,
          authorName: name,
          authorType: "customer",
          message: data.message,
          createdAt: new Date(),
        },
      ],
      lastReplyAt: new Date(),
    });

    await notifyAllStaff({
      title: "New support ticket",
      message: `${name} opened ticket ${ticket.ticketNumber}: ${ticket.subject}`,
      type: "ticket",
      link: "/admin/tickets",
    });

    if (isEmailConfigured()) {
      await sendEmail({
        to: SITE.email,
        subject: `New support ticket ${ticket.ticketNumber}`,
        html: `<p>${name} (${email}) opened a ${data.priority} priority ticket.</p><p><strong>${ticket.subject}</strong></p><p>${data.message}</p>`,
      });
    }

    return ok(
      { id: ticket._id.toString(), ticketNumber: ticket.ticketNumber },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
