import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const { token } = (await request.json()) as { token?: string };
    if (!token) return fail("Verification token is required.", 400);

    await connectDB();

    const user = await User.findOne({ emailVerificationToken: token }).select(
      "+emailVerificationToken"
    );
    if (!user) {
      return fail("This verification link is invalid or has already been used.", 400);
    }

    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    await user.save();

    return ok({ verified: true });
  } catch (error) {
    return handleApiError(error);
  }
}
