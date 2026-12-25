import { NextRequest, NextResponse } from "next/server";
import { getPublishedServices, getPublishedFaqs } from "@/lib/cms";
import { checkRateLimit } from "@/lib/rate-limit";

/**
 * AI Chatbot & Knowledge Base Endpoint (Ready for OpenAI / Gemini / LLM upgrade).
 * Currently answers from live PostgreSQL Services & FAQs without external API cost.
 */
export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`chat:${ip}`, 25, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Try again in a moment." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { message?: string; lang?: string };
    const message = (body.message || "").trim().toLowerCase();
    const lang =
      body.lang === "hi" ||
      body.lang === "ur" ||
      body.lang === "bn" ||
      body.lang === "ar"
        ? body.lang
        : "en";

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const [services, faqs] = await Promise.all([
      getPublishedServices(),
      getPublishedFaqs(),
    ]);

    // Keyword match against live CMS FAQs & Services
    const matchedFaq = faqs.find((f) => {
      const q = (f.question_i18n[lang] || f.question_i18n.en || "").toLowerCase();
      const a = (f.answer_i18n[lang] || f.answer_i18n.en || "").toLowerCase();
      const tokens = message.split(/\s+/).filter((t) => t.length > 3);
      return tokens.some((tok) => q.includes(tok) || a.includes(tok));
    });

    if (matchedFaq) {
      return NextResponse.json({
        reply:
          matchedFaq.answer_i18n[lang] ||
          matchedFaq.answer_i18n.en,
        suggestedAction: "/book",
      });
    }

    const matchedSvc = services.find((s) => {
      const t = (s.title_i18n[lang] || s.title_i18n.en || "").toLowerCase();
      const d = (s.short_desc_i18n[lang] || s.short_desc_i18n.en || "").toLowerCase();
      const tokens = message.split(/\s+/).filter((w) => w.length > 2);
      return tokens.some((tok) => t.includes(tok) || d.includes(tok));
    });

    if (matchedSvc) {
      const title = matchedSvc.title_i18n[lang] || matchedSvc.title_i18n.en;
      const desc = matchedSvc.short_desc_i18n[lang] || matchedSvc.short_desc_i18n.en;
      const time = matchedSvc.timeline_i18n[lang] || matchedSvc.timeline_i18n.en;
      return NextResponse.json({
        reply: `${title}: ${desc} (${time})`,
        suggestedAction: `/services#${matchedSvc.slug}`,
      });
    }

    const defaultReplies: Record<string, string> = {
      en: "Our Riyadh advisory desk handles Parent Company & MISA, Name Clearance, CR, VAT/ZATCA, Qiwa, Muqeem, GOSI, Mudad, SPL, and Balady License. You can book a free consultation or message us directly on WhatsApp (+966 55 036 6874).",
      bn: "আমাদের রিয়াদ ডেস্ক Parent Company ও MISA থেকে শুরু করে Name Clearance, CR, VAT/ZATCA, Qiwa, Muqeem, GOSI, Mudad, SPL এবং Balady License-এর সব কাজ করে। আপনি ফ্রি কনসালটেশন নিতে পারেন বা সরাসরি WhatsApp (+966 55 036 6874)-এ মেসেজ দিতে পারেন।",
      ar: "يتولى مكتبنا بالرياض تأسيس الشركات من الشركة الأم وMISA إلى حجز الاسم، السجل التجاري، الضريبة، قوى، مقيم، GOSI، مدد، SPL ورخصة بلدي. يمكنك طلب استشارة مجانية أو مراسلتنا على واتساب (+966 55 036 6874).",
      hi: "हमारा रियाद डेस्क Parent Company व MISA से लेकर CR, VAT/ZATCA, Qiwa, Muqeem, GOSI, Mudad, SPL और Balady लाइसेंस संभालता है। आप फ्री कंसल्टेशन बुक कर सकते हैं या WhatsApp (+966 55 036 6874) पर बात कर सकते हैं।",
      ur: "ہمارا ریاض ڈیسک Parent Company اور MISA سے لے کر CR، VAT/ZATCA، Qiwa، Muqeem، GOSI، Mudad، SPL اور بلدیہ لائسنس تمام مراحل مکمل کرتا ہے۔ آپ مفت مشاورت بک کر سکتے ہیں یا واٹس ایپ (+966 55 036 6874) پر رابطہ کر سکتے ہیں۔",
    };

    return NextResponse.json({
      reply: defaultReplies[lang],
      suggestedAction: "/book",
    });
  } catch (err) {
    console.error("Chat error:", err);
    return NextResponse.json(
      { error: "Unable to process chat request." },
      { status: 500 }
    );
  }
}
