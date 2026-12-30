import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getAllTeamMembers, getPublishedTeamMembers } from "@/lib/cms";
import { teamMemberInputSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "1";
  if (all) {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const members = await getAllTeamMembers();
    return NextResponse.json({ members });
  }
  const members = await getPublishedTeamMembers();
  return NextResponse.json({ members });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = teamMemberInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid team member data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  const rows = await query(
    `INSERT INTO team_members
     (id, name, department, photo_url, email, phone, linkedin_url, sort_order, is_featured, is_published, role_i18n, bio_i18n)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb)
     RETURNING *`,
    [
      id,
      d.name,
      d.department,
      d.photoUrl,
      d.email,
      d.phone,
      d.linkedinUrl,
      d.sortOrder,
      d.isFeatured,
      d.isPublished,
      JSON.stringify(d.role),
      JSON.stringify(d.bio),
    ]
  );
  return NextResponse.json({ ok: true, member: rows[0] }, { status: 201 });
}
