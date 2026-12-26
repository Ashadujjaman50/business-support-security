import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import {
  getFacebookIntegration,
  isFacebookMessengerEnabled,
} from "@/lib/facebook";

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");

  const expectedToken =
    process.env.FACEBOOK_WEBHOOK_VERIFY_TOKEN || "bs_fb_verify_token";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

interface FbAttachment {
  type?: string;
  payload?: { url?: string };
}

interface FbMessagingEvent {
  sender?: { id?: string };
  recipient?: { id?: string };
  message?: {
    mid?: string;
    text?: string;
    is_echo?: boolean;
    attachments?: FbAttachment[];
  };
  postback?: { title?: string; payload?: string };
}

export async function POST(req: NextRequest) {
  if (!isFacebookMessengerEnabled()) {
    return NextResponse.json({ ok: true, ignored: "disabled" });
  }

  try {
    const body = (await req.json()) as {
      object?: string;
      entry?: { id?: string; messaging?: FbMessagingEvent[] }[];
    };

    if (body.object !== "page" || !Array.isArray(body.entry)) {
      return NextResponse.json({ ok: true });
    }

    const fbCfg = await getFacebookIntegration();

    for (const entry of body.entry) {
      const pageId = entry.id || fbCfg.pageId || "unknown";
      const events = entry.messaging || [];

      for (const ev of events) {
        if (ev.message?.is_echo) continue;
        const senderPsid = ev.sender?.id;
        const firstAttachment = ev.message?.attachments?.[0];
        const attachmentType = firstAttachment?.type || "";
        const attachmentUrl = firstAttachment?.payload?.url || "";
        const rawText = (
          ev.message?.text ||
          ev.postback?.title ||
          ev.postback?.payload ||
          ""
        ).trim();
        const text =
          rawText ||
          (attachmentUrl
            ? attachmentType === "image"
              ? "📷 Image"
              : `📎 ${attachmentType || "Attachment"}`
            : "");

        if (!senderPsid || (!text && !attachmentUrl)) continue;

        let conv = await queryOne<{
          id: string;
          sender_name: string;
          status: string;
          assigned_to: string;
        }>(
          "SELECT id, sender_name, status, assigned_to FROM fb_conversations WHERE page_id = $1 AND sender_psid = $2",
          [pageId, senderPsid]
        );

        let senderName = conv?.sender_name || "";
        const needsNameLookup =
          !senderName || senderName.startsWith("FB User (");
        if (
          needsNameLookup &&
          fbCfg.pageAccessToken &&
          !fbCfg.pageAccessToken.startsWith("demo_")
        ) {
          try {
            const profRes = await fetch(
              `https://graph.facebook.com/v21.0/${encodeURIComponent(
                senderPsid
              )}?fields=first_name,last_name,name&access_token=${encodeURIComponent(
                fbCfg.pageAccessToken
              )}`
            );
            if (profRes.ok) {
              const prof = (await profRes.json()) as {
                name?: string;
                first_name?: string;
                last_name?: string;
              };
              senderName =
                prof.name ||
                [prof.first_name, prof.last_name].filter(Boolean).join(" ") ||
                senderName;
            }
          } catch {
            // ignore profile fetch error
          }
        }

        if (!conv) {
          const convId = crypto.randomUUID();
          const rows = await query<{
            id: string;
            sender_name: string;
            status: string;
            assigned_to: string;
          }>(
            `INSERT INTO fb_conversations (id, page_id, page_name, sender_psid, sender_name, status)
             VALUES ($1, $2, $3, $4, $5, 'OPEN')
             RETURNING id, sender_name, status, assigned_to`,
            [
              convId,
              pageId,
              fbCfg.pageName || pageId,
              senderPsid,
              senderName || `FB User (${senderPsid.slice(-6)})`,
            ]
          );
          conv = rows[0];
        } else {
          const nextStatus =
            conv.status === "CLOSED"
              ? conv.assigned_to
                ? "ASSIGNED"
                : "OPEN"
              : conv.status;
          await query(
            `UPDATE fb_conversations
             SET sender_name = COALESCE(NULLIF($1, ''), sender_name),
                 status = $2,
                 last_message_at = NOW()
             WHERE id = $3`,
            [senderName, nextStatus, conv.id]
          );
        }

        await query(
          `INSERT INTO fb_messages (id, conversation_id, mid, sender_type, sender_name, message, attachment_type, attachment_url)
           VALUES ($1, $2, $3, 'visitor', $4, $5, $6, $7)`,
          [
            crypto.randomUUID(),
            conv.id,
            ev.message?.mid || "",
            senderName || conv.sender_name || `FB User (${senderPsid.slice(-6)})`,
            text,
            attachmentType,
            attachmentUrl,
          ]
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Facebook webhook error:", err);
    return NextResponse.json({ ok: true });
  }
}
