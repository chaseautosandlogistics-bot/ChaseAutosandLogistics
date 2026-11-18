import { connectDB } from "@/lib/db";
import { handleApiError, ok } from "@/lib/api";
import { contactSchema } from "@/lib/validators";
import { SupportTicket } from "@/models/SupportTicket";
import { generateReference } from "@/lib/utils";
import { notifyAllStaff } from "@/services/notifications";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { SITE } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const data = contactSchema.parse(await request.json());

    await connectDB();

    const ticket = await SupportTicket.create({
      ticketNumber: generateReference("CA-CON"),
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
      category: "General",
      priority: "medium",
      status: "open",
      lastReplyAt: new Date(),
    });

    await notifyAllStaff({
      title: "New contact message",
      message: `${data.name}: ${data.subject}`,
      type: "ticket",
      link: "/admin/tickets",
    });

    if (isEmailConfigured()) {
      await sendEmail({
        to: SITE.email,
        subject: `Contact form: ${data.subject}`,
        html: `<p>From: ${data.name} (${data.email})</p><p>${data.message}</p>`,
      });
    }

    return ok({ received: true, reference: ticket.ticketNumber }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
