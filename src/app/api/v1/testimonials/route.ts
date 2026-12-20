import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getAllTestimonials, getPublishedTestimonials } from "@/lib/cms";
import { testimonialInputSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "1";
  if (all) {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const testimonials = await getAllTestimonials();
    return NextResponse.json({ testimonials });
  }
  const testimonials = await getPublishedTestimonials();
  return NextResponse.json({ testimonials });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = testimonialInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid testimonial data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  const rows = await query(
    `INSERT INTO testimonials (id, client_name, company_or_country, rating, is_featured, is_published, quote_i18n)
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
     RETURNING *`,
    [
      id,
      d.clientName,
      d.companyOrCountry,
      d.rating,
      d.isFeatured,
      d.isPublished,
      JSON.stringify(d.quote),
    ]
  );
  return NextResponse.json({ ok: true, testimonial: rows[0] }, { status: 201 });
}
