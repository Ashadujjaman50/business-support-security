"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { OurTeamSection } from "@/components/OurTeamSection";
import type { Lang } from "@/lib/translations";

const HERO_COPY: Record<
  Lang,
  { eyebrow: string; title: string; subtitle: string; cta: string; book: string }
> = {
  en: {
    eyebrow: "Our Team",
    title: "Meet Our Saudi Business Setup & Compliance Consultants",
    subtitle:
      "Dedicated licensing specialists, ZATCA tax advisors, and government relations (PRO) officers working together in Riyadh.",
    cta: "Get a Free Quote",
    book: "Book Consultation",
  },
  bn: {
    eyebrow: "আমাদের টিম",
    title: "আমাদের সৌদি বিজনেস সেটআপ ও কমপ্লায়েন্স কনসালট্যান্টদের সাথে পরিচিত হোন",
    subtitle:
      "রিয়াদে লাইসেন্সিং বিশেষজ্ঞ, ZATCA ট্যাক্স উপদেষ্টা ও সরকারি লিয়াজোঁ (PRO) কর্মকর্তাদের সমন্বিত টিম।",
    cta: "ফ্রি কোটেশন নিন",
    book: "কনসালটেশন বুক করুন",
  },
  ar: {
    eyebrow: "فريقنا",
    title: "تعرّف على مستشاري تأسيس الأعمال والالتزام في السعودية",
    subtitle:
      "متخصصون في التراخيص وضريبة الزكاة والدخل والعلاقات الحكومية يعملون معاً في الرياض لخدمة أعمالك.",
    cta: "احصل على عرض سعر",
    book: "احجز استشارة",
  },
  hi: {
    eyebrow: "हमारी टीम",
    title: "हमारे सऊदी बिजनेस सेटअप और अनुपालन सलाहकारों से मिलें",
    subtitle:
      "रियाद में लाइसेंसिंग विशेषज्ञ, ZATCA कर सलाहकार और सरकारी संबंध (PRO) अधिकारी एक साथ काम करते हैं।",
    cta: "मुफ़्त कोट प्राप्त करें",
    book: "परामर्श बुक करें",
  },
  ur: {
    eyebrow: "ہماری ٹیم",
    title: "ہمارے سعودی بزنس سیٹ اپ اور کمپلائنس کنسلٹنٹس سے ملیں",
    subtitle:
      "ریاض میں لائسنسنگ ماہرین، ZATCA ٹیکس مشیر اور سرکاری رابطہ (PRO) افسران کی مشترکہ ٹیم۔",
    cta: "مفت کوٹیشن حاصل کریں",
    book: "مشاورت بک کریں",
  },
};

export default function OurTeamPage() {
  const { lang } = useLanguage();
  const { settings } = useSiteData();
  const copy = HERO_COPY[lang] || HERO_COPY.en;

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-[#003166] text-white py-16 sm:py-20 border-b border-white/10">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.appearance.ourTeamBanner || "/images/hero-about.jpg"}
            alt="Our Team"
            style={{
              objectPosition:
                settings.appearance.ourTeamBannerPosition || "center 22%",
            }}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003166]/85 via-[#004894]/65 to-[#231f20]/45 backdrop-blur-[2px] rtl:bg-gradient-to-l" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF5C72]">
              {copy.eyebrow}
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {copy.title}
            </h1>
            <p className="text-base text-slate-200 sm:text-lg leading-relaxed">
              {copy.subtitle}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A6162E] transition-colors"
              >
                <span>{copy.cta}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                <Calendar className="h-4 w-4" />
                <span>{copy.book}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <OurTeamSection />
    </div>
  );
}
