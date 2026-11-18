import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { registerSchema } from "@/lib/validators";
import { hashPassword } from "@/lib/password";
import { User } from "@/models/User";
import { Admin } from "@/models/Admin";
import { sendEmail, verificationEmail } from "@/lib/email";
import { ROLES } from "@/lib/constants";
import { createSessionToken, setSessionCookie } from "@/lib/session";
import { logActivity } from "@/services/activity";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    await connectDB();

    const existingUser = await User.findOne({ email: data.email.toLowerCase() });
    const existingStaff = await Admin.findOne({
      email: data.email.toLowerCase(),
    });
    if (existingUser || existingStaff) {
      return fail("An account with this email address already exists.", 409);
    }

    const verificationToken = crypto.randomBytes(24).toString("hex");
    const password = await hashPassword(data.password);

    const user = await User.create({
      fullName: data.fullName,
      email: data.email.toLowerCase(),
      phone: data.phone,
      password,
      role: ROLES.CUSTOMER,
      emailVerificationToken: verificationToken,
    });

    const token = await createSessionToken({
      sub: user._id.toString(),
      email: user.email,
      name: user.fullName,
      role: user.role,
      kind: "customer",
    });
    await setSessionCookie(token);

    await sendEmail({
      to: user.email,
      subject: "Verify your Chase Autos and Logistics account",
      html: verificationEmail(user.fullName, verificationToken),
    });

    await logActivity({
      actor: user._id.toString(),
      actorName: user.fullName,
      actorRole: user.role,
      action: "account.register",
      module: "auth",
      description: `New customer registered: ${user.email}`,
      ip: request.headers.get("x-forwarded-for") || undefined,
    });

    return ok(
      {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
      },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
