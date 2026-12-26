import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { leadInputSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { dispatchOutboundWebhook } from "@/lib/webhooks";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const leads = isAdminOrSuper(session.role)
      ? await query("SELECT * FROM leads ORDER BY created_at DESC")
      : await query(
          "SELECT * FROM leads WHERE assigned_to = $1 ORDER BY created_at DESC",
          [session.userId]
        );
  return NextResponse.json({ leads });
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`lead:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again shortly." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = leadInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const id = crypto.randomUUID();
    const rows = await query(
      `INSERT INTO leads (
        id, name, phone, email, nationality, service, message, source_page, utm_params, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, 'NEW')
      RETURNING *`,
      [
        id,
        d.name,
        d.phone,
        d.email || "",
        d.nationality || "",
        d.service || "",
        d.message || "",
        d.sourcePage || "/",
        JSON.stringify(d.utmParams || {}),
      ]
    );

    void dispatchOutboundWebhook("lead.created", {
      id,
      name: d.name,
      phone: d.phone,
      email: d.email,
      nationality: d.nationality,
      service: d.service,
      sourcePage: d.sourcePage,
    });

    return NextResponse.json({ ok: true, lead: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Create lead error:", err);
    return NextResponse.json(
      { error: "Failed to save inquiry." },
      { status: 500 }
    );
  }
}
