import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { CHAT_COPY, detectExplicitScriptLang } from "@/lib/chat-copy";
import type { Lang } from "@/lib/translations";

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "127.0.0.1"
  );
}

interface ChatSessionRow {
  id: string;
  visitor_ip: string;
  visitor_token: string;
  lang: string;
  selected_service: string;
  visitor_name: string;
  visitor_phone: string;
  status: string;
  assigned_to: string;
  assigned_name: string;
  last_message_at: string;
  created_at: string;
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token")?.trim();
  const ip = getClientIp(req);

  let session: ChatSessionRow | null = null;
  if (token) {
    session = await queryOne<ChatSessionRow>(
      "SELECT * FROM chat_sessions WHERE visitor_token = $1",
      [token]
    );
  }
  if (!session && ip && ip !== "127.0.0.1") {
    session = await queryOne<ChatSessionRow>(
      "SELECT * FROM chat_sessions WHERE visitor_ip = $1 AND status != 'CLOSED' ORDER BY last_message_at DESC LIMIT 1",
      [ip]
    );
  }

  if (!session) {
    return NextResponse.json({ session: null, messages: [] });
  }

  const messages = await query(
    "SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC",
    [session.id]
  );

  return NextResponse.json({ session, messages });
}

function normalizeLang(val?: string): Lang {
  return val === "bn" || val === "ar" || val === "hi" || val === "ur"
    ? val
    : "en";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`chat-session:${ip}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      token?: string;
      lang?: string;
      initLang?: string;
      confirmLang?: string;
      reopen?: boolean;
      rating?: number;
      ratingNote?: string;
      selectedService?: string;
      message?: string;
      visitorName?: string;
      visitorPhone?: string;
    };

    const visitorToken =
      body.token?.trim() || `vis_${crypto.randomUUID()}`;

    let session = await queryOne<ChatSessionRow>(
      "SELECT * FROM chat_sessions WHERE visitor_token = $1",
      [visitorToken]
    );

    const requestedLang = normalizeLang(
      body.confirmLang || body.initLang || session?.lang || body.lang
    );

    if (!session) {
      const id = crypto.randomUUID();
      const rows = await query<ChatSessionRow>(
        `INSERT INTO chat_sessions (
          id, visitor_ip, visitor_token, lang, selected_service, visitor_name, visitor_phone, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'OPEN')
        RETURNING *`,
        [
          id,
          ip,
          visitorToken,
          requestedLang,
          body.selectedService || "",
          body.visitorName || "",
          body.visitorPhone || "",
        ]
      );
      session = rows[0];
    }

    // Active session language only changes when explicitly initialized or confirmed
    let activeLang: Lang = normalizeLang(session.lang);
    if (body.initLang) {
      activeLang = normalizeLang(body.initLang);
    } else if (body.confirmLang) {
      activeLang = normalizeLang(body.confirmLang);
    }
    const copy = CHAT_COPY[activeLang] || CHAT_COPY.en;

    // Handle star rating submission on closed chat
    if (typeof body.rating === "number" && body.rating >= 1 && body.rating <= 5) {
      const ratingVal = Math.round(body.rating);
      await query(
        `UPDATE chat_sessions SET rating = $1, rating_note = $2, last_message_at = NOW() WHERE id = $3`,
        [ratingVal, (body.ratingNote || "").trim(), session.id]
      );
      await query(
        `INSERT INTO chat_messages (id, session_id, sender_type, sender_name, message)
         VALUES ($1, $2, 'bot', 'BS Security Assistant', $3)`,
        [
          crypto.randomUUID(),
          session.id,
          `★ Visitor rated this chat ${ratingVal}/5.`,
        ]
      );
      const updatedSession = await queryOne<ChatSessionRow>(
        "SELECT * FROM chat_sessions WHERE id = $1",
        [session.id]
      );
      const messages = await query(
        "SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC",
        [session.id]
      );
      return NextResponse.json({ ok: true, session: updatedSession, messages });
    }

    // Reopen closed chat when visitor chooses to start a new chat (keeping message history)
    const nextStatus =
      body.reopen || session.status === "CLOSED"
        ? session.assigned_to
          ? "ASSIGNED"
          : "OPEN"
        : session.status;

    const nextService = body.reopen
      ? ""
      : body.selectedService?.trim() || session.selected_service;
    const nextName = body.visitorName?.trim() || session.visitor_name;
    const nextPhone = body.visitorPhone?.trim() || session.visitor_phone;

    await query(
      `UPDATE chat_sessions
       SET lang = $1, selected_service = $2, visitor_name = $3, visitor_phone = $4, visitor_ip = $5,
           status = $6, rating = CASE WHEN $7 THEN 0 ELSE rating END, last_message_at = NOW()
       WHERE id = $8`,
      [
        activeLang,
        nextService,
        nextName,
        nextPhone,
        ip,
        nextStatus,
        Boolean(body.reopen),
        session.id,
      ]
    );

    // Handle explicit language switch confirmation ("Yes" in popup)
    if (body.confirmLang) {
      await query(
        `INSERT INTO chat_messages (id, session_id, sender_type, sender_name, message)
         VALUES ($1, $2, 'bot', 'BS Security Assistant', $3)`,
        [crypto.randomUUID(), session.id, copy.switchPrompt.switchedNotice]
      );
      const updatedSession = await queryOne<ChatSessionRow>(
        "SELECT * FROM chat_sessions WHERE id = $1",
        [session.id]
      );
      const messages = await query(
        "SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC",
        [session.id]
      );
      return NextResponse.json({
        ok: true,
        session: updatedSession,
        messages,
      });
    }

    // Insert visitor message (if service selected or text message sent)
    const userMsgText = (body.message || body.selectedService || "").trim();
    if (userMsgText) {
      await query(
        `INSERT INTO chat_messages (id, session_id, sender_type, sender_name, message)
         VALUES ($1, $2, 'visitor', $3, $4)`,
        [
          crypto.randomUUID(),
          session.id,
          nextName || `Visitor (${ip})`,
          userMsgText,
        ]
      );
    }

    // Detect if visitor typed in a different language than the active session language
    let suggestedLang: Lang | null = null;
    if (body.message) {
      const explicitLang = detectExplicitScriptLang(body.message, activeLang);
      if (explicitLang && explicitLang !== activeLang) {
        suggestedLang = explicitLang;
      }
    }

    // Check if an agent has already replied/claimed this session
    const agentMsgCount = await queryOne<{ count: string | number }>(
      "SELECT COUNT(*) AS count FROM chat_messages WHERE session_id = $1 AND sender_type = 'agent'",
      [session.id]
    );
    const hasAgent = Number(agentMsgCount?.count ?? 0) > 0;

    // Automated official guided bot reply:
    // - Only if human agent hasn't taken over yet
    // - Do NOT send default handoff reply if visitor just typed in a different language (show switch popup instead)
    // - Send handoffConfirm only ONCE per session (when no handoffConfirm has been sent yet)
    if (!hasAgent && !suggestedLang) {
      let botReply = "";
      if (body.selectedService && !body.message) {
        botReply = copy.askContact(body.selectedService);
      } else if (body.message) {
        const phoneMatch = userMsgText.match(/(\+?\d[\d\s-]{6,15})/);
        if (phoneMatch && !nextPhone) {
          await query(
            "UPDATE chat_sessions SET visitor_phone = $1 WHERE id = $2",
            [phoneMatch[1].trim(), session.id]
          );
        }

        const botMsgCountRow = await queryOne<{ count: string | number }>(
          "SELECT COUNT(*) AS count FROM chat_messages WHERE session_id = $1 AND sender_type = 'bot'",
          [session.id]
        );
        const botMsgCount = Number(botMsgCountRow?.count ?? 0);
        const alreadySentHandoff = nextService ? botMsgCount >= 2 : botMsgCount >= 1;

        if (!alreadySentHandoff) {
          botReply = copy.handoffConfirm(
            nextService || "Saudi Business Setup",
            nextName
          );
        }
      }

      if (botReply) {
        await query(
          `INSERT INTO chat_messages (id, session_id, sender_type, sender_name, message)
           VALUES ($1, $2, 'bot', 'BS Security Assistant', $3)`,
          [crypto.randomUUID(), session.id, botReply]
        );
      }
    }

    const updatedSession = await queryOne<ChatSessionRow>(
      "SELECT * FROM chat_sessions WHERE id = $1",
      [session.id]
    );
    const messages = await query(
      "SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC",
      [session.id]
    );

    return NextResponse.json({
      ok: true,
      session: updatedSession,
      messages,
      suggestedLang,
    });
  } catch (err) {
    console.error("Chat session POST error:", err);
    return NextResponse.json(
      { error: "Unable to send chat message." },
      { status: 500 }
    );
  }
}
