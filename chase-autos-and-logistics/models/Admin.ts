import mongoose, { Schema, type Document, type Model } from "mongoose";
import { ROLE_PERMISSIONS, ROLES, type Permission, type Role } from "@/lib/constants";

export interface IAdmin extends Document {
  _id: mongoose.Types.ObjectId;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: Role;
  /** Optional per-account permission overrides. Falls back to role defaults. */
  permissions?: Permission[];
  avatar?: string;
  status: "active" | "suspended";
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  lastLogin?: Date;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, required: true, trim: true },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.SUPER_ADMIN,
      index: true,
    },
    permissions: { type: [String], default: undefined },
    avatar: { type: String },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
      index: true,
    },
    lastLogin: { type: Date },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

AdminSchema.methods.effectivePermissions = function (): Permission[] {
  if (this.permissions?.length) return this.permissions;
  return ROLE_PERMISSIONS[this.role as Role] ?? [];
};

export const Admin: Model<IAdmin> =
  (mongoose.models.Admin as Model<IAdmin>) ||
  mongoose.model<IAdmin>("Admin", AdminSchema);
