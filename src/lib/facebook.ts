import { query, queryOne } from "./db";

export interface FacebookIntegrationConfig {
  connected: boolean;
  pageId: string;
  pageName: string;
  pageCategory?: string;
  pageAccessToken: string;
  autoReplyEnabled: boolean;
  connectedAt?: string;
}

const DEFAULT_FB_CONFIG: FacebookIntegrationConfig = {
  connected: false,
  pageId: "",
  pageName: "",
  pageCategory: "",
  pageAccessToken: "",
  autoReplyEnabled: true,
};

export function isFacebookMessengerEnabled(): boolean {
  return process.env.FACEBOOK_MESSENGER_ENABLED === "true";
}

export function getPublicOrigin(req: {
  headers: { get(name: string): string | null };
  nextUrl: { origin: string; protocol: string; host: string };
}): string {
  const host =
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    req.nextUrl.host;
  if (
    host &&
    !host.startsWith("0.0.0.0") &&
    !host.startsWith("127.0.0.1")
  ) {
    const isLocal = host.startsWith("localhost");
    const proto =
      req.headers.get("x-forwarded-proto") ||
      (isLocal ? "http" : "https");
    return `${proto}://${host}`;
  }
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || req.nextUrl.origin
  );
}

export function isFacebookOAuthConfigured(): boolean {
  return Boolean(
    process.env.FACEBOOK_APP_ID?.trim() &&
      process.env.FACEBOOK_APP_SECRET?.trim()
  );
}

export async function getFacebookIntegration(): Promise<FacebookIntegrationConfig> {
  const row = await queryOne<{ value: FacebookIntegrationConfig }>(
    "SELECT value FROM site_settings WHERE key = 'facebook'"
  );
  return { ...DEFAULT_FB_CONFIG, ...(row?.value || {}) };
}

export async function saveFacebookIntegration(
  cfg: FacebookIntegrationConfig
): Promise<void> {
  await query(
    `INSERT INTO site_settings (key, value, updated_at)
     VALUES ('facebook', $1::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
    [JSON.stringify(cfg)]
  );
}

export async function sendFacebookMessengerText(
  recipientPsid: string,
  text: string,
  pageAccessToken: string,
  pageId?: string
): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  if (!pageAccessToken || pageAccessToken.startsWith("demo_")) {
    return { ok: true, messageId: `local_${Date.now()}` };
  }

  const endpoint = pageId
    ? `https://graph.facebook.com/v21.0/${encodeURIComponent(pageId)}/messages`
    : "https://graph.facebook.com/v21.0/me/messages";

  try {
    const res = await fetch(
      `${endpoint}?access_token=${encodeURIComponent(pageAccessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient: { id: recipientPsid },
          messaging_type: "RESPONSE",
          message: { text },
        }),
      }
    );
    const data = (await res.json()) as {
      message_id?: string;
      error?: { message?: string };
    };
    if (!res.ok) {
      return {
        ok: false,
        error: data.error?.message || "Facebook Graph API error",
      };
    }
    return { ok: true, messageId: data.message_id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function sendFacebookMessengerAttachment(
  recipientPsid: string,
  attachmentType: "image" | "audio" | "video" | "file",
  fileBuffer: Buffer,
  filename: string,
  mimeType: string,
  pageAccessToken: string,
  pageId?: string
): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  if (!pageAccessToken || pageAccessToken.startsWith("demo_")) {
    return { ok: true, messageId: `local_att_${Date.now()}` };
  }

  const endpoint = pageId
    ? `https://graph.facebook.com/v21.0/${encodeURIComponent(pageId)}/messages`
    : "https://graph.facebook.com/v21.0/me/messages";

  try {
    const form = new FormData();
    form.append("recipient", JSON.stringify({ id: recipientPsid }));
    form.append("messaging_type", "RESPONSE");
    form.append(
      "message",
      JSON.stringify({
        attachment: {
          type: attachmentType,
          payload: { is_reusable: true },
        },
      })
    );
    const blob = new Blob([new Uint8Array(fileBuffer)], {
      type: mimeType || "application/octet-stream",
    });
    form.append("filedata", blob, filename);

    const res = await fetch(
      `${endpoint}?access_token=${encodeURIComponent(pageAccessToken)}`,
      { method: "POST", body: form }
    );
    const data = (await res.json()) as {
      message_id?: string;
      error?: { message?: string };
    };
    if (!res.ok) {
      return {
        ok: false,
        error: data.error?.message || "Facebook attachment upload failed",
      };
    }
    return { ok: true, messageId: data.message_id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
