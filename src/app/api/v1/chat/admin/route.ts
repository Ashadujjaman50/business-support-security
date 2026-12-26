import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sessions = isAdminOrSuper(session.role)
    ? await query(
        `SELECT s.*,
          (SELECT message FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
          (SELECT sender_type FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.created_at DESC LIMIT 1) AS last_sender_type
         FROM chat_sessions s
         ORDER BY s.last_message_at DESC`
      )
    : await query(
        `SELECT s.*,
          (SELECT message FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
          (SELECT sender_type FROM chat_messages m WHERE m.session_id = s.id ORDER BY m.created_at DESC LIMIT 1) AS last_sender_type
         FROM chat_sessions s
         WHERE s.assigned_to = '' OR s.assigned_to = $1
         ORDER BY s.last_message_at DESC`,
        [session.userId]
      );

  return NextResponse.json({ sessions });
}
