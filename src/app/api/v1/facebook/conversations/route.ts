import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { isFacebookMessengerEnabled } from "@/lib/facebook";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isFacebookMessengerEnabled()) {
    return NextResponse.json({ conversations: [], enabled: false });
  }

  const conversations = isAdminOrSuper(session.role)
    ? await query(
        `SELECT c.*,
          (SELECT message FROM fb_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
          (SELECT sender_type FROM fb_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_sender_type
         FROM fb_conversations c
         ORDER BY c.last_message_at DESC`
      )
    : await query(
        `SELECT c.*,
          (SELECT message FROM fb_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
          (SELECT sender_type FROM fb_messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_sender_type
         FROM fb_conversations c
         WHERE c.assigned_to = '' OR c.assigned_to = $1
         ORDER BY c.last_message_at DESC`,
        [session.userId]
      );

  return NextResponse.json({ conversations, enabled: true });
}
