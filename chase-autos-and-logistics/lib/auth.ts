import { connectDB } from "@/lib/db";
import { getSession, type SessionPayload } from "@/lib/session";
import { User, type IUser } from "@/models/User";
import { Admin, type IAdmin } from "@/models/Admin";
import { resolvePermissions } from "@/lib/session";
import type { Permission } from "@/lib/constants";

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  return getSession();
}

export async function getCurrentUser(): Promise<IUser | null> {
  const session = await getSession();
  if (!session || session.kind !== "customer") return null;
  await connectDB();
  const user = await User.findById(session.sub);
  if (!user || user.status === "suspended") return null;
  return user;
}

export async function getCurrentAdmin(): Promise<IAdmin | null> {
  const session = await getSession();
  if (!session || session.kind !== "staff") return null;
  await connectDB();
  const admin = await Admin.findById(session.sub);
  if (!admin || admin.status === "suspended") return null;
  return admin;
}

export async function requireUser(): Promise<IUser> {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Authentication required.", 401);
  return user;
}

export async function requireAdmin(
  permission?: Permission
): Promise<IAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new AuthError("Administrator access required.", 403);
  if (permission) {
    const permissions = resolvePermissions(
      admin.role,
      admin.permissions as Permission[] | undefined
    );
    if (!permissions.includes(permission)) {
      throw new AuthError("You do not have permission for this action.", 403);
    }
  }
  return admin;
}
