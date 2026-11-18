import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { forgotPasswordSchema } from "@/lib/validators";
import { User } from "@/models/User";
import { Admin } from "@/models/Admin";
import { resetPasswordEmail, sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = forgotPasswordSchema.parse(body);
    const normalized = email.toLowerCase();

    await connectDB();

    const account =
      (await User.findOne({ email: normalized })) ||
      (await Admin.findOne({ email: normalized }));

    // Always respond with success to avoid leaking which emails exist.
    if (!account) {
      return ok({ sent: true });
    }

    const token = crypto.randomBytes(32).toString("hex");
    account.passwordResetToken = token;
    account.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await account.save();

    await sendEmail({
      to: account.email,
      subject: "Reset your Chase Autos and Logistics password",
      html: resetPasswordEmail(account.fullName, token),
    });

    return ok({ sent: true });
  } catch (error) {
    return handleApiError(error);
  }
}
