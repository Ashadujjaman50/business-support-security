import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const chatSession = await queryOne<{
    id: string;
    assigned_to: string;
  }>("SELECT * FROM chat_sessions WHERE id = $1", [id]);

  if (!chatSession) {
    return NextResponse.json({ error: "Chat session not found" }, { status: 404 });
  }

  if (
    !isAdminOrSuper(session.role) &&
    chatSession.assigned_to &&
    chatSession.assigned_to !== session.userId
  ) {
    return NextResponse.json(
      { error: "This chat is already booked with another moderator." },
      { status: 403 }
    );
  }

  const messages = await query(
    "SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC",
    [id]
  );

  return NextResponse.json({ session: chatSession, messages });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const chatSession = await queryOne<{
    id: string;
    visitor_ip: string;
    status: string;
    assigned_to: string;
    assigned_name: string;
  }>("SELECT * FROM chat_sessions WHERE id = $1", [id]);

  if (!chatSession) {
    return NextResponse.json({ error: "Chat session not found" }, { status: 404 });
  }

  if (chatSession.status === "CLOSED") {
    return NextResponse.json(
      { error: "This chat is closed. Reopen it first to reply." },
      { status: 400 }
    );
  }

  // Only unassigned chats or chats assigned to this moderator (or Super Admin) can be replied to
  if (
    !isAdminOrSuper(session.role) &&
    chatSession.assigned_to &&
    chatSession.assigned_to !== session.userId
  ) {
    return NextResponse.json(
      { error: "This visitor chat is already booked with another moderator." },
      { status: 403 }
    );
  }

  const body = (await req.json()) as { message?: string };
  const text = (body.message || "").trim();
  if (!text) {
    return NextResponse.json(
      { error: "Reply message cannot be empty." },
      { status: 400 }
    );
  }

  // First-reply auto-booking: if unassigned, claim/book this visitor slot to the replying Moderator/Admin
  let claimedBy = chatSession.assigned_to;
  let claimedName = chatSession.assigned_name;
  if (!claimedBy) {
    claimedBy = session.userId;
    claimedName = session.name;
    await query(
      `UPDATE chat_sessions SET assigned_to = $1, assigned_name = $2, status = 'ASSIGNED', last_message_at = NOW()
       WHERE id = $3`,
      [claimedBy, claimedName, id]
    );
    await logActivity(
      session,
      "CLAIM_CHAT",
      "chat_session",
      id,
      `Auto-booked live chat with visitor IP ${chatSession.visitor_ip} on first reply`
    );
  } else {
    await query(
      "UPDATE chat_sessions SET last_message_at = NOW() WHERE id = $1",
      [id]
    );
  }

  await query(
    `INSERT INTO chat_messages (id, session_id, sender_type, sender_name, message)
     VALUES ($1, $2, 'agent', $3, $4)`,
    [crypto.randomUUID(), id, session.name, text]
  );

  await logActivity(
    session,
    "REPLY_CHAT",
    "chat_session",
    id,
    `Replied to live chat (${chatSession.visitor_ip}): "${text.slice(0, 60)}"`
  );

  const messages = await query(
    "SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC",
    [id]
  );

  return NextResponse.json({
    ok: true,
    assignedTo: claimedBy,
    assignedName: claimedName,
    messages,
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await req.json()) as {
    assignedTo?: string;
    status?: string;
  };

  let assignedName = "";
  if (body.assignedTo && isAdminOrSuper(session.role)) {
    const targetUser = await queryOne<{ name: string }>(
      "SELECT name FROM users WHERE id = $1",
      [body.assignedTo]
    );
    assignedName = targetUser?.name || "";
  }

  if (isAdminOrSuper(session.role) && body.assignedTo !== undefined) {
    await query(
      `UPDATE chat_sessions
       SET assigned_to = $1, assigned_name = $2, status = $3
       WHERE id = $4`,
      [
        body.assignedTo,
        assignedName,
        body.status || (body.assignedTo ? "ASSIGNED" : "OPEN"),
        id,
      ]
    );
    await logActivity(
      session,
      "ASSIGN_CHAT",
      "chat_session",
      id,
      body.assignedTo
        ? `Assigned live chat to ${assignedName}`
        : "Unassigned live chat"
    );
  } else if (body.status) {
    await query("UPDATE chat_sessions SET status = $1 WHERE id = $2", [
      body.status,
      id,
    ]);
  }

  return NextResponse.json({ ok: true });
}
