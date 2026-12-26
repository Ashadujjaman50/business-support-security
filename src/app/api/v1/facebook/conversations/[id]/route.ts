import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import {
  getFacebookIntegration,
  isFacebookMessengerEnabled,
  sendFacebookMessengerText,
} from "@/lib/facebook";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const conv = await queryOne<{
    id: string;
    assigned_to: string;
  }>("SELECT * FROM fb_conversations WHERE id = $1", [id]);

  if (!conv) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  if (
    !isAdminOrSuper(session.role) &&
    conv.assigned_to &&
    conv.assigned_to !== session.userId
  ) {
    return NextResponse.json(
      { error: "This Facebook chat is booked with another moderator." },
      { status: 403 }
    );
  }

  const messages = await query(
    "SELECT * FROM fb_messages WHERE conversation_id = $1 ORDER BY created_at ASC",
    [id]
  );

  return NextResponse.json({ conversation: conv, messages });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isFacebookMessengerEnabled()) {
    return NextResponse.json(
      { error: "Facebook Messenger is disabled in .env." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const conv = await queryOne<{
    id: string;
    page_id: string;
    sender_psid: string;
    sender_name: string;
    status: string;
    assigned_to: string;
    assigned_name: string;
  }>("SELECT * FROM fb_conversations WHERE id = $1", [id]);

  if (!conv) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  if (conv.status === "CLOSED") {
    return NextResponse.json(
      { error: "This conversation is closed. Reopen it first." },
      { status: 400 }
    );
  }

  if (
    !isAdminOrSuper(session.role) &&
    conv.assigned_to &&
    conv.assigned_to !== session.userId
  ) {
    return NextResponse.json(
      { error: "This Facebook chat is already booked with another moderator." },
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

  const fbCfg = await getFacebookIntegration();
  if (!fbCfg.connected || !fbCfg.pageAccessToken) {
    return NextResponse.json(
      { error: "No Facebook Page is currently connected in Settings." },
      { status: 400 }
    );
  }

  const sendRes = await sendFacebookMessengerText(
    conv.sender_psid,
    text,
    fbCfg.pageAccessToken,
    conv.page_id || fbCfg.pageId
  );
  if (!sendRes.ok) {
    return NextResponse.json(
      { error: sendRes.error || "Failed to send message to Facebook." },
      { status: 502 }
    );
  }

  let claimedBy = conv.assigned_to;
  let claimedName = conv.assigned_name;
  if (!claimedBy) {
    claimedBy = session.userId;
    claimedName = session.name;
    await query(
      `UPDATE fb_conversations SET assigned_to = $1, assigned_name = $2, status = 'ASSIGNED', last_message_at = NOW() WHERE id = $3`,
      [claimedBy, claimedName, id]
    );
    await logActivity(
      session,
      "CLAIM_FB_CHAT",
      "fb_conversation",
      id,
      `Auto-booked Facebook chat with ${conv.sender_name || conv.sender_psid}`
    );
  } else {
    await query(
      "UPDATE fb_conversations SET last_message_at = NOW() WHERE id = $1",
      [id]
    );
  }

  await query(
    `INSERT INTO fb_messages (id, conversation_id, mid, sender_type, sender_name, message)
     VALUES ($1, $2, $3, 'agent', $4, $5)`,
    [crypto.randomUUID(), id, sendRes.messageId || "", session.name, text]
  );

  await logActivity(
    session,
    "REPLY_FB_CHAT",
    "fb_conversation",
    id,
    `Replied to Facebook user ${conv.sender_name || conv.sender_psid}: "${text.slice(0, 60)}"`
  );

  const messages = await query(
    "SELECT * FROM fb_messages WHERE conversation_id = $1 ORDER BY created_at ASC",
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
      `UPDATE fb_conversations SET assigned_to = $1, assigned_name = $2, status = $3 WHERE id = $4`,
      [
        body.assignedTo,
        assignedName,
        body.status || (body.assignedTo ? "ASSIGNED" : "OPEN"),
        id,
      ]
    );
    await logActivity(
      session,
      "ASSIGN_FB_CHAT",
      "fb_conversation",
      id,
      body.assignedTo
        ? `Assigned Facebook chat to ${assignedName}`
        : "Unassigned Facebook chat"
    );
  } else if (body.status) {
    await query("UPDATE fb_conversations SET status = $1 WHERE id = $2", [
      body.status,
      id,
    ]);
  }

  return NextResponse.json({ ok: true });
}
