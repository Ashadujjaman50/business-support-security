import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import {
  getFacebookIntegration,
  isFacebookMessengerEnabled,
  sendFacebookMessengerAttachment,
} from "@/lib/facebook";

function detectAttachmentType(
  mime: string,
  filename: string
): "image" | "audio" | "video" | "file" {
  const lowerMime = mime.toLowerCase();
  const lowerName = filename.toLowerCase();
  if (
    lowerMime.startsWith("image/") ||
    /\.(png|jpe?g|gif|webp)$/i.test(lowerName)
  ) {
    return "image";
  }
  if (
    lowerMime.startsWith("audio/") ||
    /\.(mp3|wav|ogg|m4a|webm|aac)$/i.test(lowerName)
  ) {
    return "audio";
  }
  if (
    lowerMime.startsWith("video/") ||
    /\.(mp4|mov|avi|mkv)$/i.test(lowerName)
  ) {
    return "video";
  }
  return "file";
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
    return NextResponse.json(
      { error: "Conversation not found" },
      { status: 404 }
    );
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

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const fbCfg = await getFacebookIntegration();
  if (!fbCfg.connected || !fbCfg.pageAccessToken) {
    return NextResponse.json(
      { error: "No Facebook Page is currently connected." },
      { status: 400 }
    );
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const safeExt =
    path.extname(file.name || "").replace(/[^a-zA-Z0-9.]/g, "") ||
    (file.type.includes("audio") ? ".webm" : ".bin");
  const savedName = `${crypto.randomUUID()}${safeExt}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads", "fb");
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, savedName), buffer);
  const localUrl = `/api/v1/facebook/media/${savedName}`;

  const attachmentType = detectAttachmentType(file.type || "", file.name || "");
  const sendRes = await sendFacebookMessengerAttachment(
    conv.sender_psid,
    attachmentType,
    buffer,
    file.name || savedName,
    file.type || "application/octet-stream",
    fbCfg.pageAccessToken,
    conv.page_id || fbCfg.pageId
  );

  if (!sendRes.ok) {
    return NextResponse.json(
      { error: sendRes.error || "Failed to send attachment to Facebook." },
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
  } else {
    await query(
      "UPDATE fb_conversations SET last_message_at = NOW() WHERE id = $1",
      [id]
    );
  }

  const label =
    attachmentType === "image"
      ? "📷 Image"
      : attachmentType === "audio"
      ? "🎤 Voice message"
      : `📎 ${file.name || "Attachment"}`;

  await query(
    `INSERT INTO fb_messages (id, conversation_id, mid, sender_type, sender_name, message, attachment_type, attachment_url)
     VALUES ($1, $2, $3, 'agent', $4, $5, $6, $7)`,
    [
      crypto.randomUUID(),
      id,
      sendRes.messageId || "",
      session.name,
      label,
      attachmentType,
      localUrl,
    ]
  );

  await logActivity(
    session,
    "REPLY_FB_ATTACHMENT",
    "fb_conversation",
    id,
    `Sent ${attachmentType} to Facebook user ${conv.sender_name || conv.sender_psid}`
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
