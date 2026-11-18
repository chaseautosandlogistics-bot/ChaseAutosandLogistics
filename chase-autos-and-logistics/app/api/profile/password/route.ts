import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validators";
import { hashPassword, verifyPassword } from "@/lib/password";
import { User } from "@/models/User";

export async function PATCH(request: Request) {
  try {
    const sessionUser = await requireUser();
    const data = changePasswordSchema.parse(await request.json());

    await connectDB();
    const user = await User.findById(sessionUser._id).select("+password");
    if (!user) return fail("Account not found.", 404);

    const valid = await verifyPassword(data.currentPassword, user.password);
    if (!valid) return fail("Your current password is incorrect.", 400);

    user.password = await hashPassword(data.newPassword);
    await user.save();

    return ok({ updated: true });
  } catch (error) {
    return handleApiError(error);
  }
}
