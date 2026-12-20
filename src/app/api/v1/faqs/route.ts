import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getAllFaqs, getPublishedFaqs } from "@/lib/cms";
import { faqInputSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "1";
  if (all) {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const faqs = await getAllFaqs();
    return NextResponse.json({ faqs });
  }
  const faqs = await getPublishedFaqs();
  return NextResponse.json({ faqs });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = faqInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid FAQ data" }, { status: 400 });
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  const rows = await query(
    `INSERT INTO faqs (id, category, sort_order, is_published, question_i18n, answer_i18n)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb)
     RETURNING *`,
    [
      id,
      d.category,
      d.sortOrder,
      d.isPublished,
      JSON.stringify(d.question),
      JSON.stringify(d.answer),
    ]
  );
  return NextResponse.json({ ok: true, faq: rows[0] }, { status: 201 });
}
