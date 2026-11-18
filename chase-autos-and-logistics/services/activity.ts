import mongoose from "mongoose";
import { ActivityLog } from "@/models/ActivityLog";

export interface LogActivityInput {
  actor?: string | mongoose.Types.ObjectId;
  actorName: string;
  actorRole: string;
  action: string;
  module: string;
  description: string;
  targetId?: string;
  ip?: string;
}

export async function logActivity(input: LogActivityInput) {
  try {
    await ActivityLog.create({
      actor: input.actor,
      actorName: input.actorName,
      actorRole: input.actorRole,
      action: input.action,
      module: input.module,
      description: input.description,
      targetId: input.targetId,
      ip: input.ip,
    });
  } catch (error) {
    console.error("[ACTIVITY_LOG_ERROR]", error);
  }
}
