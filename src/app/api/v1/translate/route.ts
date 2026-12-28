import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

const TARGET_LANGS = ["bn", "ar", "hi", "ur"] as const;
type TargetLang = (typeof TARGET_LANGS)[number];

async function translateText(text: string, target: TargetLang): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(trimmed)}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Translation failed (${res.status})`);
  }
  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    return trimmed;
  }
  const segments = data[0] as Array<[string, ...unknown[]]>;
  return segments.map((seg) => (typeof seg?.[0] === "string" ? seg[0] : "")).join("");
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      fields?: Record<string, string>;
      targetLangs?: TargetLang[];
    };
    const fields = body.fields || {};
    const requestedLangs = (
      Array.isArray(body.targetLangs) && body.targetLangs.length > 0
        ? body.targetLangs
        : [...TARGET_LANGS]
    ).filter((l): l is TargetLang =>
      (TARGET_LANGS as readonly string[]).includes(l)
    );

    const entries = Object.entries(fields).filter(
      ([, v]) => typeof v === "string" && v.trim().length > 0
    );

    const translations: Record<string, Record<string, string>> = {};
    await Promise.all(
      requestedLangs.map(async (lang) => {
        const langResult: Record<string, string> = {};
        await Promise.all(
          entries.map(async ([key, value]) => {
            langResult[key] = await translateText(value, lang);
          })
        );
        translations[lang] = langResult;
      })
    );

    return NextResponse.json({ ok: true, translations });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Translation error" },
      { status: 500 }
    );
  }
}
