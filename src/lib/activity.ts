import crypto from "crypto";
import { query } from "./db";
import type { AdminSession } from "./auth";

export interface DbActivityLog {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_email: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  created_at: string;
}

export async function logActivity(
  actor: Pick<AdminSession, "userId" | "name" | "email" | "role">,
  action: string,
  entityType: string,
  entityId = "",
  details = ""
): Promise<void> {
  try {
    await query(
      `INSERT INTO activity_logs (id, actor_id, actor_name, actor_email, actor_role, action, entity_type, entity_id, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        crypto.randomUUID(),
        actor.userId,
        actor.name,
        actor.email,
        actor.role,
        action,
        entityType,
        entityId,
        details,
      ]
    );
  } catch (err) {
    console.error("Activity log error:", err);
  }
}
