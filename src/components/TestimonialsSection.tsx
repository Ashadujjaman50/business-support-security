"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";

export function TestimonialsSection() {
  const { lang, isRtl } = useLanguage();
  const { testimonials } = useSiteData();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const current = Math.abs(el.scrollLeft);
    setCanPrev(current > 12);
    setCanNext(maxScroll > 12 && current < maxScroll - 12);

    if (maxScroll > 0 && testimonials.length > 1) {
      const ratio = Math.min(1, Math.max(0, current / maxScroll));
      setActiveIndex(Math.round(ratio * (testimonials.length - 1)));
    }
  }, [testimonials.length]);

  useEffect(() => {
    updateScrollState();
    window.addEventListener("resize", updateScrollState);
    return () => window.removeEventListener("resize", updateScrollState);
  }, [updateScrollState]);

  if (!testimonials || testimonials.length === 0) return null;

  const headings: Record<string, { eyebrow: string; title: string; sub: string }> = {
    en: {
      eyebrow: "CLIENT REVIEWS",
      title: "Trusted by Founders Across Saudi Arabia",
      sub: "Verified stories from entrepreneurs who launched with Business Support and Security.",
    },
    bn: {
      eyebrow: "ক্লায়েন্ট রিভিউ",
      title: "সৌদি আরব জুড়ে উদ্যোক্তাদের বিশ্বস্ত",
      sub: "Business Support and Security-এর সাথে যাত্রা শুরু করা উদ্যোক্তাদের বাস্তব অভিজ্ঞতা।",
    },
    ar: {
      eyebrow: "آراء العملاء",
      title: "موثوق من رواد الأعمال في جميع أنحاء السعودية",
      sub: "قصص نجاح موثقة لرواد أعمال أسسوا شركاتهم مع Business Support and Security.",
    },
    hi: {
      eyebrow: "ग्राहक समीक्षाएं",
      title: "सऊदी अरब में उद्यमियों का भरोसा",
      sub: "Business Support and Security के साथ अपनी कंपनी शुरू करने वाले संस्थापकों के अनुभव।",
    },
    ur: {
      eyebrow: "کلائنٹ ریویوز",
      title: "سعودی عرب میں کاروباری حضرات کا اعتماد",
      sub: "Business Support and Security کے ساتھ اپنی کمپنی شروع کرنے والے کلائنٹس کے تجربات۔",
    },
  };

  const h = headings[lang] || headings.en;

  const scrollRow = (direction: "prev" | "next") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(320, el.clientWidth * 0.68);
    const sign = direction === "next" ? 1 : -1;
    el.scrollBy({
      left: (isRtl ? -1 : 1) * sign * step,
      behavior: "smooth",
    });
  };

  const scrollToIndex = (idx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const ratio = testimonials.length > 1 ? idx / (testimonials.length - 1) : 0;
    el.scrollTo({
      left: (isRtl ? -1 : 1) * ratio * maxScroll,
      behavior: "smooth",
    });
  };

  return (
    <section className="bg-white py-20 border-b border-[#E3E8F2]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Title (unchanged position) */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C81E3A]">
            {h.eyebrow}
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
            {h.title}
          </h2>
          <p className="mt-3 text-base text-slate-600">{h.sub}</p>
        </div>

        {/* Single-Row Scrollable Carousel with Floating Side Arrows */}
        <div className="relative mt-12">
          <button
            type="button"
            onClick={() => scrollRow("prev")}
            disabled={!canPrev}
            aria-label="Previous reviews"
            className={`hidden md:flex absolute top-1/2 -translate-y-1/2 -start-4 z-20 h-11 w-11 items-center justify-center rounded-full border border-[#E3E8F2] bg-white/95 text-[#0B1F4D] shadow-md backdrop-blur-xs transition-all cursor-pointer ${
              canPrev
                ? "opacity-100 hover:bg-[#0B1F4D] hover:text-white hover:border-[#0B1F4D] hover:scale-105"
                : "opacity-0 pointer-events-none"
            }`}
          >
            <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
          </button>

          <button
            type="button"
            onClick={() => scrollRow("next")}
            disabled={!canNext}
            aria-label="Next reviews"
            className={`hidden md:flex absolute top-1/2 -translate-y-1/2 -end-4 z-20 h-11 w-11 items-center justify-center rounded-full border border-[#E3E8F2] bg-white/95 text-[#0B1F4D] shadow-md backdrop-blur-xs transition-all cursor-pointer ${
              canNext
                ? "opacity-100 hover:bg-[#0B1F4D] hover:text-white hover:border-[#0B1F4D] hover:scale-105"
                : "opacity-0 pointer-events-none"
            }`}
          >
            <ChevronRight className="h-5 w-5 rtl:rotate-180" />
          </button>

          <div
            ref={scrollRef}
            onScroll={updateScrollState}
            className="no-scrollbar flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth py-1"
          >
            {testimonials.map((item) => {
              const quoteText =
                item.quote_i18n?.[lang] || item.quote_i18n?.en || "";
              const cleanMeta = (item.company_or_country || "").replace(
                /\uFFFD/g,
                "·"
              );

              return (
                <article
                  key={item.id}
                  className="flex shrink-0 snap-start w-[86%] sm:w-[360px] lg:w-[calc((100%-3rem)/3)] flex-col justify-between rounded-2xl border border-[#E3E8F2] bg-[#F9FBFE] p-6 shadow-xs transition-all duration-200 hover:border-[#0B1F4D]/25 hover:shadow-md"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: item.rating || 5 }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-amber-400" />
                        ))}
                      </div>
                      <Quote className="h-5 w-5 text-[#C81E3A]/30" />
                    </div>
                    <p className="text-sm leading-relaxed text-[#0D1B36]">
                      “{quoteText}”
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#E3E8F2] pt-4">
                    <p className="text-sm font-bold text-[#0B1F4D]">
                      {item.client_name}
                    </p>
                    <p className="text-xs text-slate-500">{cleanMeta}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Clean Pill Pagination Dots */}
        {testimonials.length > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollRow("prev")}
              disabled={!canPrev}
              aria-label="Previous reviews"
              className="flex md:hidden h-8 w-8 items-center justify-center rounded-full border border-[#E3E8F2] bg-white text-[#0B1F4D] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </button>

            <div className="flex items-center gap-1.5">
              {testimonials.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToIndex(idx)}
                  aria-label={`Go to review ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    activeIndex === idx
                      ? "w-7 bg-[#C81E3A]"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollRow("next")}
              disabled={!canNext}
              aria-label="Next reviews"
              className="flex md:hidden h-8 w-8 items-center justify-center rounded-full border border-[#E3E8F2] bg-white text-[#0B1F4D] disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
