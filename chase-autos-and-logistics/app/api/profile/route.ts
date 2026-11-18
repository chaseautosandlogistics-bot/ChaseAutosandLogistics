import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validators";
import { User } from "@/models/User";
import { Admin } from "@/models/Admin";

export async function GET() {
  try {
    const user = await requireUser();
    return ok({
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      addresses: user.addresses,
      emailVerified: user.emailVerified,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const data = profileUpdateSchema.parse(await request.json());
    const email = data.email.toLowerCase();

    await connectDB();

    if (email !== user.email) {
      const [existingUser, existingStaff] = await Promise.all([
        User.findOne({ email, _id: { $ne: user._id } }),
        Admin.findOne({ email }),
      ]);
      if (existingUser || existingStaff) {
        return fail("That email address is already in use.", 409);
      }
    }

    user.fullName = data.fullName;
    user.phone = data.phone;
    user.email = email;
    user.avatar = data.avatar || undefined;
    await user.save();

    return ok({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
