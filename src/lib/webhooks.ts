import crypto from "crypto";

export async function dispatchOutboundWebhook(
  eventType: "lead.created" | "appointment.created",
  payload: Record<string, unknown>
): Promise<void> {
  const targets = [
    process.env.CRM_WEBHOOK_URL?.trim(),
    process.env.WHATSAPP_WEBHOOK_URL?.trim(),
  ].filter(Boolean) as string[];

  if (targets.length === 0) return;

  const body = JSON.stringify({
    event: eventType,
    timestamp: new Date().toISOString(),
    data: payload,
  });

  const secret = process.env.WEBHOOK_SECRET?.trim() || "";
  const signature = secret
    ? crypto.createHmac("sha256", secret).update(body).digest("hex")
    : "";

  await Promise.allSettled(
    targets.map((url) =>
      fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(signature ? { "X-BS-Signature": signature } : {}),
        },
        body,
        signal: AbortSignal.timeout(4000),
      })
    )
  );
}
