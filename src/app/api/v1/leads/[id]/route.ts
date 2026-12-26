import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";
import { leadUpdateSchema } from "@/lib/validation";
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
    name: string;
    status: string;
    assigned_to: string;
  }>("SELECT id, name, status, assigned_to FROM leads WHERE id = $1", [id]);

  if (!existing) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  if (
    !isAdminOrSuper(session.role) &&
    existing.assigned_to !== session.userId
  ) {
    return NextResponse.json(
      { error: "You can only update leads assigned to you." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const nextAssignedTo =
    isAdminOrSuper(session.role) && parsed.data.assignedTo !== undefined
      ? parsed.data.assignedTo
      : existing.assigned_to || "";

  const rows = await query(
    `UPDATE leads SET status = $1, notes = $2, assigned_to = $3, updated_at = NOW()
     WHERE id = $4 RETURNING *`,
    [parsed.data.status, parsed.data.notes, nextAssignedTo, id]
  );

  const actionDetails: string[] = [];
  if (parsed.data.status !== existing.status) {
    actionDetails.push(`status: ${existing.status} -> ${parsed.data.status}`);
  }
  if (nextAssignedTo !== (existing.assigned_to || "")) {
    actionDetails.push(
      nextAssignedTo ? `assigned to user ${nextAssignedTo}` : "unassigned"
    );
  }
  if (parsed.data.notes) {
    actionDetails.push(`note: "${parsed.data.notes.slice(0, 80)}"`);
  }

  await logActivity(
    session,
    "UPDATE_LEAD",
    "lead",
    id,
    `Updated lead "${existing.name}" (${actionDetails.join(", ") || "updated"})`
  );

  return NextResponse.json({ ok: true, lead: rows[0] });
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
  await query("DELETE FROM leads WHERE id = $1", [id]);
  await logActivity(session, "DELETE_LEAD", "lead", id, "Deleted lead");
  return NextResponse.json({ ok: true });
}
