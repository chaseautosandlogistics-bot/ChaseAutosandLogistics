import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { fail, handleApiError, ok, parsePagination } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { PERMISSIONS, STAFF_ROLES, ROLE_LABELS, type Role } from "@/lib/constants";
import { Admin } from "@/models/Admin";
import { User } from "@/models/User";
import { staffSchema } from "@/lib/validators";
import { hashPassword } from "@/lib/password";
import { logActivity } from "@/services/activity";

export async function GET(request: Request) {
  try {
    await requireAdmin(PERMISSIONS.STAFF);
    await connectDB();
    const { page, limit, skip } = parsePagination(request.url, 15);

    const [items, total] = await Promise.all([
      Admin.find()
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Admin.countDocuments(),
    ]);

    return ok({
      items,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit) || 1,
      roles: STAFF_ROLES.map((role: Role) => ({
        value: role,
        label: ROLE_LABELS[role],
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const actor = await requireAdmin(PERMISSIONS.STAFF);
    const data = staffSchema.parse(await request.json());

    if (!data.password) {
      return fail("A password is required for new staff accounts.", 400);
    }
    if (!STAFF_ROLES.includes(data.role as Role)) {
      return fail("Invalid staff role.", 400);
    }

    await connectDB();
    const email = data.email.toLowerCase();
    const [existingAdmin, existingUser] = await Promise.all([
      Admin.findOne({ email }),
      User.findOne({ email }),
    ]);
    if (existingAdmin || existingUser) {
      return fail("An account with this email already exists.", 409);
    }

    const staff = await Admin.create({
      fullName: data.fullName,
      email,
      phone: data.phone,
      role: data.role,
      password: await hashPassword(data.password),
      permissions: data.permissions?.length ? data.permissions : undefined,
      status: data.status,
      createdBy: actor._id,
    });

    await logActivity({
      actor: actor._id.toString(),
      actorName: actor.fullName,
      actorRole: actor.role,
      action: "staff.create",
      module: "staff",
      description: `Created staff account: ${staff.email} (${staff.role})`,
      targetId: staff._id.toString(),
    });

    const safe = staff.toObject();
    delete (safe as { password?: string }).password;
    return ok(safe, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
