"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Trophy,
  Calendar,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import type { I18nText } from "@/lib/cms";
import type { Lang } from "@/lib/translations";

function pickText(obj: I18nText | undefined, lang: Lang): string {
  if (!obj) return "";
  return obj[lang] || obj.en || "";
}

const PAGE_COPY: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    challenge: string;
    solution: string;
    outcome: string;
    ctaTitle: string;
    ctaDesc: string;
    ctaBtn: string;
    bookBtn: string;
    empty: string;
  }
> = {
  en: {
    eyebrow: "Client Success Stories",
    title: "Real Businesses We Helped Launch & Scale in Saudi Arabia",
    subtitle:
      "See how we guide local and international investors through MISA licensing, CR registration, ZATCA compliance, and workforce scaling.",
    challenge: "Challenge",
    solution: "Our Solution",
    outcome: "Result & Outcome",
    ctaTitle: "Ready to Write Your Saudi Success Story?",
    ctaDesc:
      "Speak with our Riyadh advisory team for a tailored roadmap covering MISA, CR, VAT, Qiwa, and ongoing compliance.",
    ctaBtn: "Get a Free Quote",
    bookBtn: "Book Free Consultation",
    empty: "Success stories will appear here once published from the Admin CMS.",
  },
  bn: {
    eyebrow: "সাকসেস স্টোরি",
    title: "সৌদি আরবে আমাদের সহায়তায় গড়ে ওঠা সফল ব্যবসাগুলো",
    subtitle:
      "MISA লাইসেন্স, CR রেজিস্ট্রেশন, ZATCA কমপ্লায়েন্স ও ওয়ার্কফোর্স সেটআপে আমরা কীভাবে ক্লায়েন্টদের সাহায্য করেছি তা দেখুন।",
    challenge: "চ্যালেঞ্জ",
    solution: "আমাদের সমাধান",
    outcome: "ফলাফল",
    ctaTitle: "সৌদি আরবে আপনার ব্যবসার সফল যাত্রা শুরু করতে প্রস্তুত?",
    ctaDesc:
      "MISA, CR, ভ্যাট, Qiwa এবং সম্পূর্ণ কমপ্লায়েন্স রোডম্যাপের জন্য আমাদের রিয়াদ টিমের সাথে কথা বলুন।",
    ctaBtn: "ফ্রি কোটেশন নিন",
    bookBtn: "ফ্রি কনসালটেশন বুক করুন",
    empty: "অ্যাডমিন প্যানেল থেকে পাবলিশ করলে এখানে সাকসেস স্টোরি দেখা যাবে।",
  },
  ar: {
    eyebrow: "قصص النجاح",
    title: "شركات ساعدناها على التأسيس والنمو في المملكة العربية السعودية",
    subtitle:
      "تعرّف على كيف نوجّه المستثمرين المحليين والدوليين في تراخيص الاستثمار والسجل التجاري والالتزام الضريبي.",
    challenge: "التحدي",
    solution: "الحل المقدم",
    outcome: "النتيجة",
    ctaTitle: "هل أنت مستعد لبدء قصة نجاحك في السعودية؟",
    ctaDesc:
      "تحدث مع فريقنا الاستشاري في الرياض للحصول على خطة واضحة للتأسيس والالتزام.",
    ctaBtn: "احصل على عرض سعر",
    bookBtn: "احجز استشارة مجانية",
    empty: "ستظهر قصص النجاح هنا بمجرد نشرها من لوحة التحكم.",
  },
  hi: {
    eyebrow: "सफलता की कहानियाँ",
    title: "सऊदी अरब में हमने जिन व्यवसायों को लॉन्च और स्केल करने में मदद की",
    subtitle:
      "देखें कि हम MISA लाइसेंसिंग, CR पंजीकरण, ZATCA अनुपालन और कार्यबल विस्तार में निवेशकों का मार्गदर्शन कैसे करते हैं।",
    challenge: "चुनौती",
    solution: "हमारा समाधान",
    outcome: "परिणाम",
    ctaTitle: "सऊदी अरब में अपनी सफलता की कहानी शुरू करने के लिए तैयार हैं?",
    ctaDesc:
      "MISA, CR, VAT और अनुपालन रोडमैप के लिए हमारी रियाद टीम से बात करें।",
    ctaBtn: "मुफ़्त कोट प्राप्त करें",
    bookBtn: "मुफ़्त परामर्श बुक करें",
    empty: "एडमिन पैनल से प्रकाशित होने के बाद सफलता की कहानियाँ यहाँ दिखेंगी।",
  },
  ur: {
    eyebrow: "کامیابی کی کہانیاں",
    title: "سعودی عرب میں ہم نے جن کاروباروں کو لانچ اور ترقی دینے میں مدد کی",
    subtitle:
      "دیکھیں کہ ہم MISA لائسنسنگ، CR رجسٹریشن، ZATCA کمپلائنس اور ورک فورس سیٹ اپ میں کس طرح رہنمائی کرتے ہیں۔",
    challenge: "چیلنج",
    solution: "ہمارا حل",
    outcome: "نتیجہ",
    ctaTitle: "سعودی عرب میں اپنی کامیابی کی کہانی شروع کرنے کے لیے تیار ہیں؟",
    ctaDesc:
      "MISA، CR، VAT اور مکمل کمپلائنس روڈ میپ کے لیے ہماری ریاض ٹیم سے رابطہ کریں۔",
    ctaBtn: "مفت کوٹیشن حاصل کریں",
    bookBtn: "مفت مشاورت بک کریں",
    empty: "ایڈمن پینل سے شائع ہونے کے بعد کامیابی کی کہانیاں یہاں نظر آئیں گی۔",
  },
};

export default function SuccessStoryPage() {
  const { lang } = useLanguage();
  const { successStories = [], settings } = useSiteData();
  const copy = PAGE_COPY[lang] || PAGE_COPY.en;

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#003166] text-white py-16 sm:py-20 border-b border-white/10">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.appearance.successStoryBanner || "/images/hero-about.jpg"}
            alt="Client Success Stories"
            style={{
              objectPosition:
                settings.appearance.successStoryBannerPosition || "center 22%",
            }}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003166]/85 via-[#004894]/65 to-[#231f20]/45 backdrop-blur-[2px] rtl:bg-gradient-to-l" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF5C72]">
              <Trophy className="h-4 w-4" />
              <span>{copy.eyebrow}</span>
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {copy.title}
            </h1>
            <p className="text-base text-slate-200 sm:text-lg leading-relaxed">
              {copy.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Case Studies */}
      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {successStories.length === 0 ? (
            <div className="rounded-2xl border border-[#E3E8F2] bg-white p-12 text-center text-sm text-slate-500">
              {copy.empty}
            </div>
          ) : (
            successStories.map((story) => {
              const title = pickText(story.title_i18n, lang);
              const challenge = pickText(story.challenge_i18n, lang);
              const solution = pickText(story.solution_i18n, lang);
              const outcome = pickText(story.outcome_i18n, lang);
              const metrics = Array.isArray(story.metrics_json)
                ? story.metrics_json
                : [];

              return (
                <article
                  key={story.id}
                  className="overflow-hidden rounded-2xl border border-[#E3E8F2] bg-white shadow-xs"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    <div className="relative min-h-[240px] bg-[#003166] lg:col-span-5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={story.cover_image || "/images/hero-riyadh.jpg"}
                        alt={title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#003166]/90 via-[#003166]/20 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-white">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C81E3A] px-3 py-1 text-[11px] font-bold">
                          <Building2 className="h-3.5 w-3.5" />
                          <span>{story.sector}</span>
                        </span>
                        {story.timeline && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-xs">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{story.timeline}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-6 sm:p-8 lg:col-span-7 space-y-5">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-500">
                          {story.company_name && (
                            <span className="text-[#004894] font-bold">
                              {story.company_name}
                            </span>
                          )}
                          <span>· {story.client_name}</span>
                          {story.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-[#C81E3A]" />
                              {story.location}
                            </span>
                          )}
                        </div>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#004894]">
                          {title}
                        </h2>
                      </div>

                      {metrics.length > 0 && (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {metrics.map((m, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-[#E3E8F2] bg-[#F6F8FB] px-3.5 py-2.5"
                            >
                              <p className="text-lg font-extrabold text-[#C81E3A]">
                                {m.value}
                              </p>
                              <p className="text-[11px] font-semibold text-slate-600">
                                {m.label}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-1">
                        {challenge && (
                          <div className="space-y-1">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#004894]">
                              {copy.challenge}
                            </h3>
                            <p className="text-xs leading-relaxed text-slate-600">
                              {challenge}
                            </p>
                          </div>
                        )}
                        {solution && (
                          <div className="space-y-1">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#004894]">
                              {copy.solution}
                            </h3>
                            <p className="text-xs leading-relaxed text-slate-600">
                              {solution}
                            </p>
                          </div>
                        )}
                        {outcome && (
                          <div className="space-y-1">
                            <h3 className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>{copy.outcome}</span>
                            </h3>
                            <p className="text-xs leading-relaxed text-slate-600">
                              {outcome}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-white py-14 border-t border-[#E3E8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#004894] p-8 sm:p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-extrabold">{copy.ctaTitle}</h2>
              <p className="text-sm text-slate-200">{copy.ctaDesc}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A6162E] transition-colors"
              >
                <span>{copy.ctaBtn}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                <Calendar className="h-4 w-4" />
                <span>{copy.bookBtn}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
