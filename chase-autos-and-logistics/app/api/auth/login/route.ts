import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok } from "@/lib/api";
import { loginSchema } from "@/lib/validators";
import { verifyPassword } from "@/lib/password";
import { User } from "@/models/User";
import { Admin } from "@/models/Admin";
import { createSessionToken, setSessionCookie } from "@/lib/session";
import { resolvePermissions } from "@/lib/session";
import { logActivity } from "@/services/activity";
import type { Permission } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = loginSchema.parse(body);
    const email = data.email.toLowerCase();

    await connectDB();

    // 1) Staff accounts
    const admin = await Admin.findOne({ email }).select("+password");
    if (admin) {
      const valid = await verifyPassword(data.password, admin.password);
      if (!valid) return fail("Invalid email or password.", 401);
      if (admin.status === "suspended") {
        return fail("This staff account has been suspended.", 403);
      }

      admin.lastLogin = new Date();
      await admin.save();

      const token = await createSessionToken({
        sub: admin._id.toString(),
        email: admin.email,
        name: admin.fullName,
        role: admin.role,
        kind: "staff",
      });
      await setSessionCookie(token);

      await logActivity({
        actor: admin._id.toString(),
        actorName: admin.fullName,
        actorRole: admin.role,
        action: "auth.login",
        module: "auth",
        description: `Staff login: ${admin.email}`,
        ip: request.headers.get("x-forwarded-for") || undefined,
      });

      return ok({
        kind: "staff",
        fullName: admin.fullName,
        role: admin.role,
        permissions: resolvePermissions(
          admin.role,
          admin.permissions as Permission[] | undefined
        ),
        redirect: "/admin",
      });
    }

    // 2) Customer accounts
    const user = await User.findOne({ email }).select("+password");
    if (!user) return fail("Invalid email or password.", 401);

    const valid = await verifyPassword(data.password, user.password);
    if (!valid) return fail("Invalid email or password.", 401);

    if (user.status === "suspended") {
      return fail("Your account has been suspended. Contact support.", 403);
    }

    user.lastLogin = new Date();
    await user.save();

    const token = await createSessionToken({
      sub: user._id.toString(),
      email: user.email,
      name: user.fullName,
      role: user.role,
      kind: "customer",
    });
    await setSessionCookie(token);

    return ok({
      kind: "customer",
      fullName: user.fullName,
      role: user.role,
      permissions: [],
      redirect: "/dashboard",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
