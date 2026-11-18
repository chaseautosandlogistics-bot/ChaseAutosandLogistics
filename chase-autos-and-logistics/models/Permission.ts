import { Schema, model, models, type Document, type Model } from "mongoose";

export interface IPermission extends Document {
  key: string;
  label: string;
  module: string;
  description?: string;
}

const PermissionSchema = new Schema<IPermission>(
  {
    key: { type: String, required: true, unique: true, index: true },
    label: { type: String, required: true },
    module: { type: String, required: true },
    description: { type: String },
  },
  { timestamps: true }
);

export const Permission: Model<IPermission> =
  (models.Permission as Model<IPermission>) ||
  model<IPermission>("Permission", PermissionSchema);
