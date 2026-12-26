import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import {
  getFacebookIntegration,
  isFacebookMessengerEnabled,
  isFacebookOAuthConfigured,
  saveFacebookIntegration,
} from "@/lib/facebook";

export async function GET() {
  const session = await getAdminSession();
  if (!session || !isAdminOrSuper(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const enabled = isFacebookMessengerEnabled();
  const cfg = await getFacebookIntegration();

  return NextResponse.json({
    enabled,
    oauthConfigured: isFacebookOAuthConfigured(),
    verifyToken:
      process.env.FACEBOOK_WEBHOOK_VERIFY_TOKEN || "bs_fb_verify_token",
    integration: {
      connected: cfg.connected,
      pageId: cfg.pageId,
      pageName: cfg.pageName,
      pageCategory: cfg.pageCategory || "",
      autoReplyEnabled: cfg.autoReplyEnabled,
      connectedAt: cfg.connectedAt || "",
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session || !isAdminOrSuper(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isFacebookMessengerEnabled()) {
    return NextResponse.json(
      { error: "Facebook Messenger integration is disabled in .env." },
      { status: 400 }
    );
  }

  const body = (await req.json()) as {
    pageId?: string;
    pageName?: string;
    pageCategory?: string;
    pageAccessToken?: string;
    autoReplyEnabled?: boolean;
  };

  const current = await getFacebookIntegration();

  // Toggle auto-reply only
  if (
    typeof body.autoReplyEnabled === "boolean" &&
    !body.pageId &&
    !body.pageAccessToken
  ) {
    const next = { ...current, autoReplyEnabled: body.autoReplyEnabled };
    await saveFacebookIntegration(next);
    return NextResponse.json({ ok: true, integration: next });
  }

  const pageId = (body.pageId || "").trim();
  const pageName = (body.pageName || pageId).trim();
  const pageAccessToken = (body.pageAccessToken || "").trim();

  if (!pageId || !pageAccessToken) {
    return NextResponse.json(
      { error: "Page ID and Page Access Token are required." },
      { status: 400 }
    );
  }

  // Subscribe page to webhook messages when using a real Meta token
  if (!pageAccessToken.startsWith("demo_")) {
    try {
      await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(
          pageId
        )}/subscribed_apps?subscribed_fields=messages,messaging_postbacks&access_token=${encodeURIComponent(
          pageAccessToken
        )}`,
        { method: "POST" }
      );
    } catch {
      // Non-fatal: webhook subscription can also be done in Meta App Dashboard
    }
  }

  const next = {
    connected: true,
    pageId,
    pageName,
    pageCategory: body.pageCategory || "",
    pageAccessToken,
    autoReplyEnabled: body.autoReplyEnabled ?? true,
    connectedAt: new Date().toISOString(),
  };

  await saveFacebookIntegration(next);
  await logActivity(
    session,
    "CONNECT_FACEBOOK",
    "facebook",
    pageId,
    `Connected Facebook Page: ${pageName} (${pageId})`
  );

  return NextResponse.json({
    ok: true,
    integration: {
      connected: next.connected,
      pageId: next.pageId,
      pageName: next.pageName,
      pageCategory: next.pageCategory,
      autoReplyEnabled: next.autoReplyEnabled,
      connectedAt: next.connectedAt,
    },
  });
}

export async function DELETE() {
  const session = await getAdminSession();
  if (!session || !isAdminOrSuper(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const current = await getFacebookIntegration();
  await saveFacebookIntegration({
    connected: false,
    pageId: "",
    pageName: "",
    pageCategory: "",
    pageAccessToken: "",
    autoReplyEnabled: true,
  });

  await logActivity(
    session,
    "DISCONNECT_FACEBOOK",
    "facebook",
    current.pageId || "none",
    `Disconnected Facebook Page ${current.pageName || current.pageId}`
  );

  return NextResponse.json({ ok: true });
}
