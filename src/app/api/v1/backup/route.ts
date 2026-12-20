import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    services,
    pages,
    posts,
    faqs,
    testimonials,
    leads,
    appointments,
    siteSettings,
    mediaAssets,
  ] = await Promise.all([
    query("SELECT * FROM services ORDER BY sort_order ASC"),
    query("SELECT * FROM pages ORDER BY created_at DESC"),
    query("SELECT * FROM posts ORDER BY published_at DESC"),
    query("SELECT * FROM faqs ORDER BY sort_order ASC"),
    query("SELECT * FROM testimonials ORDER BY created_at DESC"),
    query("SELECT * FROM leads ORDER BY created_at DESC"),
    query("SELECT * FROM appointments ORDER BY created_at DESC"),
    query("SELECT * FROM site_settings"),
    query("SELECT * FROM media_assets ORDER BY created_at DESC"),
  ]);

  const backupPayload = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    exportedBy: session.email,
    tables: {
      services,
      pages,
      posts,
      faqs,
      testimonials,
      leads,
      appointments,
      site_settings: siteSettings,
      media_assets: mediaAssets,
    },
  };

  return new NextResponse(JSON.stringify(backupPayload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="bs-security-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      tables?: Record<string, Record<string, unknown>[]>;
    };
    const tables = body?.tables;
    if (!tables || typeof tables !== "object") {
      return NextResponse.json(
        { error: "Invalid backup JSON format." },
        { status: 400 }
      );
    }

    let restoredCount = 0;

    if (Array.isArray(tables.site_settings)) {
      for (const row of tables.site_settings) {
        await query(
          `INSERT INTO site_settings (key, value, updated_at)
           VALUES ($1, $2::jsonb, NOW())
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
          [String(row.key), JSON.stringify(row.value ?? {})]
        );
        restoredCount++;
      }
    }

    if (Array.isArray(tables.services)) {
      for (const r of tables.services) {
        await query(
          `INSERT INTO services (
            id, slug, number_label, category, sort_order, is_published,
            authorities, timeline_i18n, title_i18n, short_desc_i18n, full_desc_i18n, bullets_i18n, seo_meta
          ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9::jsonb,$10::jsonb,$11::jsonb,$12::jsonb,$13::jsonb)
          ON CONFLICT (id) DO UPDATE SET
            slug = EXCLUDED.slug, number_label = EXCLUDED.number_label, category = EXCLUDED.category,
            sort_order = EXCLUDED.sort_order, is_published = EXCLUDED.is_published,
            authorities = EXCLUDED.authorities, timeline_i18n = EXCLUDED.timeline_i18n,
            title_i18n = EXCLUDED.title_i18n, short_desc_i18n = EXCLUDED.short_desc_i18n,
            full_desc_i18n = EXCLUDED.full_desc_i18n, bullets_i18n = EXCLUDED.bullets_i18n,
            seo_meta = EXCLUDED.seo_meta, updated_at = NOW()`,
          [
            String(r.id),
            String(r.slug),
            String(r.number_label ?? "01"),
            String(r.category ?? "setup"),
            Number(r.sort_order ?? 0),
            Boolean(r.is_published ?? true),
            JSON.stringify(r.authorities ?? []),
            JSON.stringify(r.timeline_i18n ?? {}),
            JSON.stringify(r.title_i18n ?? {}),
            JSON.stringify(r.short_desc_i18n ?? {}),
            JSON.stringify(r.full_desc_i18n ?? {}),
            JSON.stringify(r.bullets_i18n ?? {}),
            JSON.stringify(r.seo_meta ?? {}),
          ]
        );
        restoredCount++;
      }
    }

    if (Array.isArray(tables.faqs)) {
      for (const r of tables.faqs) {
        await query(
          `INSERT INTO faqs (id, category, sort_order, is_published, question_i18n, answer_i18n)
           VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb)
           ON CONFLICT (id) DO UPDATE SET
            category = EXCLUDED.category, sort_order = EXCLUDED.sort_order, is_published = EXCLUDED.is_published,
            question_i18n = EXCLUDED.question_i18n, answer_i18n = EXCLUDED.answer_i18n, updated_at = NOW()`,
          [
            String(r.id),
            String(r.category ?? "General"),
            Number(r.sort_order ?? 0),
            Boolean(r.is_published ?? true),
            JSON.stringify(r.question_i18n ?? {}),
            JSON.stringify(r.answer_i18n ?? {}),
          ]
        );
        restoredCount++;
      }
    }

    if (Array.isArray(tables.testimonials)) {
      for (const r of tables.testimonials) {
        await query(
          `INSERT INTO testimonials (id, client_name, company_or_country, rating, avatar_url, is_featured, is_published, quote_i18n)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb)
           ON CONFLICT (id) DO UPDATE SET
            client_name = EXCLUDED.client_name, company_or_country = EXCLUDED.company_or_country,
            rating = EXCLUDED.rating, is_featured = EXCLUDED.is_featured, is_published = EXCLUDED.is_published,
            quote_i18n = EXCLUDED.quote_i18n, updated_at = NOW()`,
          [
            String(r.id),
            String(r.client_name),
            String(r.company_or_country ?? ""),
            Number(r.rating ?? 5),
            String(r.avatar_url ?? ""),
            Boolean(r.is_featured ?? true),
            Boolean(r.is_published ?? true),
            JSON.stringify(r.quote_i18n ?? {}),
          ]
        );
        restoredCount++;
      }
    }

    if (Array.isArray(tables.posts)) {
      for (const r of tables.posts) {
        await query(
          `INSERT INTO posts (id, slug, category, cover_image, is_published, title_i18n, excerpt_i18n, content_i18n, seo_meta)
           VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8::jsonb,$9::jsonb)
           ON CONFLICT (id) DO UPDATE SET
            slug = EXCLUDED.slug, category = EXCLUDED.category, cover_image = EXCLUDED.cover_image,
            is_published = EXCLUDED.is_published, title_i18n = EXCLUDED.title_i18n,
            excerpt_i18n = EXCLUDED.excerpt_i18n, content_i18n = EXCLUDED.content_i18n,
            seo_meta = EXCLUDED.seo_meta, updated_at = NOW()`,
          [
            String(r.id),
            String(r.slug),
            String(r.category ?? "Company Setup"),
            String(r.cover_image ?? "/images/hero-riyadh.jpg"),
            Boolean(r.is_published ?? true),
            JSON.stringify(r.title_i18n ?? {}),
            JSON.stringify(r.excerpt_i18n ?? {}),
            JSON.stringify(r.content_i18n ?? {}),
            JSON.stringify(r.seo_meta ?? {}),
          ]
        );
        restoredCount++;
      }
    }

    if (Array.isArray(tables.pages)) {
      for (const r of tables.pages) {
        await query(
          `INSERT INTO pages (id, slug, template, is_published, title_i18n, subtitle_i18n, hero_image, cta_label_i18n, cta_href, sections_i18n, seo_meta)
           VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8::jsonb,$9,$10::jsonb,$11::jsonb)
           ON CONFLICT (id) DO UPDATE SET
            slug = EXCLUDED.slug, template = EXCLUDED.template, is_published = EXCLUDED.is_published,
            title_i18n = EXCLUDED.title_i18n, subtitle_i18n = EXCLUDED.subtitle_i18n,
            hero_image = EXCLUDED.hero_image, cta_label_i18n = EXCLUDED.cta_label_i18n,
            cta_href = EXCLUDED.cta_href, sections_i18n = EXCLUDED.sections_i18n,
            seo_meta = EXCLUDED.seo_meta, updated_at = NOW()`,
          [
            String(r.id),
            String(r.slug),
            String(r.template ?? "landing"),
            Boolean(r.is_published ?? true),
            JSON.stringify(r.title_i18n ?? {}),
            JSON.stringify(r.subtitle_i18n ?? {}),
            String(r.hero_image ?? "/images/hero-riyadh.jpg"),
            JSON.stringify(r.cta_label_i18n ?? {}),
            String(r.cta_href ?? "/book"),
            JSON.stringify(r.sections_i18n ?? {}),
            JSON.stringify(r.seo_meta ?? {}),
          ]
        );
        restoredCount++;
      }
    }

    return NextResponse.json({
      ok: true,
      restoredRecords: restoredCount,
    });
  } catch (err) {
    console.error("Restore error:", err);
    return NextResponse.json(
      { error: "Failed to restore backup file." },
      { status: 500 }
    );
  }
}
