import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { resetPasswordSchema } from "@/lib/validators";
import { hashPassword } from "@/lib/password";
import { User } from "@/models/User";
import { Admin } from "@/models/Admin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = resetPasswordSchema.parse(body);

    await connectDB();

    const account =
      (await User.findOne({
        passwordResetToken: data.token,
        passwordResetExpires: { $gt: new Date() },
      }).select("+passwordResetToken +passwordResetExpires")) ||
      (await Admin.findOne({
        passwordResetToken: data.token,
        passwordResetExpires: { $gt: new Date() },
      }).select("+passwordResetToken +passwordResetExpires"));

    if (!account) {
      return fail("This reset link is invalid or has expired.", 400);
    }

    account.password = await hashPassword(data.password);
    account.passwordResetToken = undefined;
    account.passwordResetExpires = undefined;
    await account.save();

    return ok({ reset: true });
  } catch (error) {
    return handleApiError(error);
  }
}
