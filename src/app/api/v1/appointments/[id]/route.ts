import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { appointmentUpdateSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = appointmentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const rows = await query(
    `UPDATE appointments SET status = $1, notes = $2, updated_at = NOW()
     WHERE id = $3 RETURNING *`,
    [parsed.data.status, parsed.data.notes, id]
  );

  if (rows.length === 0) {
    return NextResponse.json(
      { error: "Appointment not found" },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, appointment: rows[0] });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  await query("DELETE FROM appointments WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
