import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { appointmentUpdateSchema } from "@/lib/validation";
import { logActivity } from "@/lib/activity";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await queryOne<{
    id: string;
    client_name: string;
    status: string;
    assigned_to: string;
  }>("SELECT id, client_name, status, assigned_to FROM appointments WHERE id = $1", [id]);

  if (!existing) {
    return NextResponse.json(
      { error: "Appointment not found" },
      { status: 404 }
    );
  }

  if (!isAdminOrSuper(session.role) && existing.assigned_to !== session.userId) {
    return NextResponse.json(
      { error: "You can only update appointments assigned to you." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = appointmentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const nextAssignedTo =
    isAdminOrSuper(session.role) && parsed.data.assignedTo !== undefined
      ? parsed.data.assignedTo
      : existing.assigned_to || "";

  const rows = await query(
    `UPDATE appointments SET status = $1, notes = $2, assigned_to = $3, updated_at = NOW()
     WHERE id = $4 RETURNING *`,
    [parsed.data.status, parsed.data.notes, nextAssignedTo, id]
  );

  await logActivity(
    session,
    "UPDATE_APPOINTMENT",
    "appointment",
    id,
    `Updated appointment "${existing.client_name}" (status: ${parsed.data.status}${
      nextAssignedTo ? `, assigned: ${nextAssignedTo}` : ""
    })`
  );

  return NextResponse.json({ ok: true, appointment: rows[0] });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session || !isAdminOrSuper(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  await query("DELETE FROM appointments WHERE id = $1", [id]);
  await logActivity(session, "DELETE_APPOINTMENT", "appointment", id, "Deleted appointment");
  return NextResponse.json({ ok: true });
}
