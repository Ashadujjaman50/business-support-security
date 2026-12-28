import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await req.json().catch(() => ({}))) as { filename?: string };
  const nextName = String(body.filename || "").trim();
  if (!nextName || nextName.length > 160) {
    return NextResponse.json(
      { error: "Please enter a valid image name (1–160 chars)." },
      { status: 400 }
    );
  }

  const rows = await query(
    "UPDATE media_assets SET filename = $1 WHERE id = $2 RETURNING *",
    [nextName, id]
  );
  if (rows.length === 0) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, asset: rows[0] });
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
  await query("DELETE FROM media_assets WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}
