"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";

export default function BlogPage() {
  const { lang } = useLanguage();
  const { posts, settings } = useSiteData();
  const [selectedCat, setSelectedCat] = useState("ALL");

  const copy: Record<string, { eyebrow: string; title: string; sub: string; readMore: string; all: string }> = {
    en: {
      eyebrow: "INSIGHTS & NEWS",
      title: "Saudi Business Setup Guides & Regulatory Updates",
      sub: "Practical insights on MISA licensing, CR activities, ZATCA VAT, Qiwa, Mudad, and compliance in Riyadh.",
      readMore: "Read article",
      all: "All Topics",
    },
    bn: {
      eyebrow: "ব্লগ ও আপডেট",
      title: "সৌদি বিজনেস সেটআপ গাইড ও নিয়মকানুন আপডেট",
      sub: "MISA লাইসেন্স, CR অ্যাক্টিভিটি, ZATCA VAT, Qiwa, Mudad ও রিয়াদের কমপ্লায়েন্স নিয়ে কার্যকর পরামর্শ।",
      readMore: "বিস্তারিত পড়ুন",
      all: "সব বিষয়",
    },
    ar: {
      eyebrow: "المقالات والأخبار",
      title: "أدلة تأسيس الأعمال بالسعودية وتحديثات الأنظمة",
      sub: "مقالات عملية حول تراخيص MISA، السجل التجاري، ضريبة القيمة المضافة، قوى، مدد والامتثال بالرياض.",
      readMore: "اقرأ المقال",
      all: "جميع المواضيع",
    },
    hi: {
      eyebrow: "ब्लॉग और समाचार",
      title: "सऊदी बिज़नेस सेटअप गाइड और नियम अपडेट",
      sub: "MISA लाइसेंस, CR एक्टिविटी, ZATCA VAT, Qiwa, Mudad और रियाद कम्प्लायंस की उपयोगी जानकारी।",
      readMore: "पूरा लेख पढ़ें",
      all: "सभी विषय",
    },
    ur: {
      eyebrow: "بلاگ اور خبریں",
      title: "سعودی بزنس سیٹ اپ گائیڈز اور قوانین کی اپ ڈیٹس",
      sub: "MISA لائسنس، CR ایکٹیویٹیز، ZATCA VAT، Qiwa، Mudad اور ریاض کمپلائنس کے حوالے سے اہم معلومات۔",
      readMore: "مکمل مضمون پڑھیں",
      all: "تمام موضوعات",
    },
  };

  const c = copy[lang] || copy.en;
  const categories = ["ALL", ...Array.from(new Set(posts.map((p) => p.category)))];
  const visible =
    selectedCat === "ALL"
      ? posts
      : posts.filter((p) => p.category === selectedCat);

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-[#003166] text-white py-16 sm:py-20 border-b border-white/10">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.appearance.blogBanner || "/images/hero-blog.jpg"}
            alt="Saudi Business Insights"
            style={{
              objectPosition:
                settings.appearance.blogBannerPosition || "center center",
            }}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003166]/82 via-[#004894]/62 to-[#231f20]/45 backdrop-blur-[2px] rtl:bg-gradient-to-l" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF5C72]">
              {c.eyebrow}
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {c.title}
            </h1>
            <p className="text-base text-slate-300 sm:text-lg leading-relaxed">
              {c.sub}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCat === cat
                    ? "bg-[#ed1c28] text-white"
                    : "border border-white/20 bg-white/5 text-slate-200 hover:bg-white/15"
                }`}
              >
                {cat === "ALL" ? c.all : cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {visible.length === 0 ? (
            <div className="rounded-2xl border border-[#E3E8F2] bg-white p-12 text-center text-sm text-slate-500">
              Loading articles...
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {visible.map((post) => {
                const title = post.title_i18n?.[lang] || post.title_i18n?.en;
                const excerpt =
                  post.excerpt_i18n?.[lang] || post.excerpt_i18n?.en;
                return (
                  <article
                    key={post.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E3E8F2] bg-white shadow-xs hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div className="aspect-video bg-slate-100 relative overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.cover_image || "/images/hero-riyadh.jpg"}
                          alt={title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="rounded-md bg-[#FDF2F4] px-2.5 py-1 font-bold text-[#ed1c28]">
                            {post.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Calendar className="h-3.5 w-3.5" />
                            {String(post.published_at || "").slice(0, 10)}
                          </span>
                        </div>
                        <h2 className="text-lg font-extrabold text-[#004894] leading-snug">
                          {title}
                        </h2>
                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[#E3E8F2] px-6 py-4">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#004894] hover:text-[#ed1c28]"
                      >
                        <span>{c.readMore}</span>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
