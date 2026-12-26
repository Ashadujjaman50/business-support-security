import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { appointmentInputSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { dispatchOutboundWebhook } from "@/lib/webhooks";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const appointments = isAdminOrSuper(session.role)
    ? await query(
        "SELECT * FROM appointments ORDER BY preferred_date ASC, created_at DESC"
      )
    : await query(
        "SELECT * FROM appointments WHERE assigned_to = $1 ORDER BY preferred_date ASC, created_at DESC",
        [session.userId]
      );
  return NextResponse.json({ appointments });
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rate = checkRateLimit(`appt:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many booking requests. Please try again shortly." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = appointmentInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking details." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const id = crypto.randomUUID();
    const rows = await query(
      `INSERT INTO appointments (
        id, client_name, phone, email, nationality, service, preferred_date, preferred_slot, timezone, meeting_type, notes, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'PENDING')
      RETURNING *`,
      [
        id,
        d.clientName,
        d.phone,
        d.email || "",
        d.nationality || "",
        d.service,
        d.preferredDate,
        d.preferredSlot,
        d.timezone,
        d.meetingType,
        d.notes || "",
      ]
    );

    void dispatchOutboundWebhook("appointment.created", {
      id,
      clientName: d.clientName,
      phone: d.phone,
      service: d.service,
      preferredDate: d.preferredDate,
      preferredSlot: d.preferredSlot,
      meetingType: d.meetingType,
    });

    return NextResponse.json(
      { ok: true, appointment: rows[0] },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create appointment error:", err);
    return NextResponse.json(
      { error: "Failed to book appointment." },
      { status: 500 }
    );
  }
}
