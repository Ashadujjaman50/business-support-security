import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getAllPosts, getPublishedPosts } from "@/lib/cms";
import { postInputSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "1";
  if (all) {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const posts = await getAllPosts();
    return NextResponse.json({ posts });
  }
  const posts = await getPublishedPosts();
  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = postInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid post data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const id = crypto.randomUUID();
    const rows = await query(
      `INSERT INTO posts (
        id, slug, category, cover_image, is_published, title_i18n, excerpt_i18n, content_i18n, seo_meta
      ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8::jsonb, $9::jsonb)
      RETURNING *`,
      [
        id,
        d.slug,
        d.category,
        d.coverImage,
        d.isPublished,
        JSON.stringify(d.title),
        JSON.stringify(d.excerpt),
        JSON.stringify(d.content),
        JSON.stringify({
          title: `${d.title.en} | Business Support and Security`,
          description: d.excerpt.en,
        }),
      ]
    );
    return NextResponse.json({ ok: true, post: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Create post error:", err);
    return NextResponse.json(
      { error: "Failed to create post (slug may already exist)." },
      { status: 500 }
    );
  }
}
