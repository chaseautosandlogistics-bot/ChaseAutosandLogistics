import { Schema, model, models, type Document, type Model } from "mongoose";
import {
  ROLE_PERMISSIONS,
  type Permission,
  type Role as RoleType,
} from "@/lib/constants";

export interface IRole extends Document {
  name: string;
  slug: string;
  description?: string;
  permissions: Permission[];
  isSystem: boolean;
}

const RoleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    permissions: { type: [String], default: [] },
    isSystem: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Role: Model<IRole> =
  (models.Role as Model<IRole>) || model<IRole>("Role", RoleSchema);

/** Default system roles derived from the static permission map. */
export const SYSTEM_ROLES = Object.entries(ROLE_PERMISSIONS).map(
  ([slug, permissions]) => ({
    slug: slug as RoleType,
    permissions,
  })
);
