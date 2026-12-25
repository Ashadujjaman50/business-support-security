"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, CheckCircle2, ChevronDown } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { QuoteForm } from "@/components/QuoteForm";
import { TestimonialsSection } from "@/components/TestimonialsSection";

function FaqBlockRenderer({
  title,
  items,
}: {
  title?: string;
  items: { title: string; desc: string }[];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section className="bg-white py-16 border-b border-[#E3E8F2]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        {title && (
          <h2 className="text-2xl font-extrabold text-[#0B1F4D] sm:text-3xl text-center mb-8">
            {title}
          </h2>
        )}
        <div className="space-y-3">
          {items.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-[#E3E8F2] bg-[#F9FBFE] overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-sm font-bold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
                >
                  <span>{faq.title}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#C81E3A] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#E3E8F2] bg-white px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {faq.desc}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function DynamicLandingPage() {
  const params = useParams<{ slug: string }>();
  const { lang } = useLanguage();
  const { pages, faqs } = useSiteData();

  const page = pages.find((p) => p.slug === params?.slug);

  if (!page) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#0B1F4D]">
          Page not found
        </h1>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#C81E3A]"
        >
          <span>Return to Home</span>
        </Link>
      </div>
    );
  }

  const modularBlocks = page.sections_i18n?.blocks;

  // Modular Drag-and-Drop Commercial Landing Page Renderer
  if (modularBlocks && modularBlocks.length > 0) {
    return (
      <div className="flex flex-col">
        {modularBlocks.map((blk) => {
          if (blk.type === "hero") {
            return (
              <section
                key={blk.id}
                className="relative overflow-hidden bg-[#071535] text-white py-20"
              >
                <div className="absolute inset-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={blk.image || "/images/hero-riyadh.jpg"}
                    alt={blk.title || "Hero"}
                    className="h-full w-full object-cover opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#071535]/85 via-[#0B1F4D]/65 to-[#071535]/40" />
                </div>
                <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
                  {blk.title && (
                    <h1 className="text-3xl font-extrabold sm:text-5xl leading-tight">
                      {blk.title}
                    </h1>
                  )}
                  {blk.subtitle && (
                    <p className="max-w-2xl text-base text-slate-100 sm:text-lg leading-relaxed">
                      {blk.subtitle}
                    </p>
                  )}
                  {blk.buttonLabel && (
                    <div className="pt-2">
                      <Link
                        href={blk.buttonHref || "/book"}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-6 py-3.5 text-sm font-semibold text-white shadow-lg hover:bg-[#A6162E] transition-colors"
                      >
                        <span>{blk.buttonLabel}</span>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                      </Link>
                    </div>
                  )}
                </div>
              </section>
            );
          }

          if (blk.type === "features") {
            return (
              <section
                key={blk.id}
                className="bg-white py-16 border-b border-[#E3E8F2]"
              >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="mx-auto max-w-2xl text-center">
                    {blk.title && (
                      <h2 className="text-2xl font-extrabold text-[#0B1F4D] sm:text-3xl">
                        {blk.title}
                      </h2>
                    )}
                    {blk.subtitle && (
                      <p className="mt-2 text-sm sm:text-base text-slate-600">
                        {blk.subtitle}
                      </p>
                    )}
                  </div>
                  <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                    {(blk.items || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-[#E3E8F2] bg-[#F9FBFE] p-6 space-y-3"
                      >
                        <div className="flex items-center gap-2.5 text-[#0B1F4D]">
                          <CheckCircle2 className="h-5 w-5 text-[#C81E3A] shrink-0" />
                          <h3 className="text-base font-bold">{item.title}</h3>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (blk.type === "content") {
            return (
              <section
                key={blk.id}
                className="bg-[#F6F8FB] py-16 border-b border-[#E3E8F2]"
              >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
                  <div className="lg:col-span-6 space-y-4">
                    {blk.title && (
                      <h2 className="text-2xl font-extrabold text-[#0B1F4D] sm:text-3xl">
                        {blk.title}
                      </h2>
                    )}
                    {blk.body && (
                      <p className="text-sm sm:text-base leading-relaxed text-slate-600 whitespace-pre-line">
                        {blk.body}
                      </p>
                    )}
                  </div>
                  <div className="lg:col-span-6">
                    <div className="overflow-hidden rounded-2xl border border-[#E3E8F2] shadow-md aspect-[4/3] bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={blk.image || "/images/advisory-office.jpg"}
                        alt={blk.title || "Section"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (blk.type === "quote_form") {
            return (
              <section
                key={blk.id}
                id="quote-form"
                className="bg-[#F6F8FB] py-16 border-b border-[#E3E8F2]"
              >
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
                  {(blk.title || blk.subtitle) && (
                    <div className="text-center space-y-2">
                      {blk.title && (
                        <h2 className="text-2xl font-extrabold text-[#0B1F4D] sm:text-3xl">
                          {blk.title}
                        </h2>
                      )}
                      {blk.subtitle && (
                        <p className="text-sm sm:text-base text-slate-600">
                          {blk.subtitle}
                        </p>
                      )}
                    </div>
                  )}
                  <QuoteForm sourcePage={`/p/${page.slug}`} />
                </div>
              </section>
            );
          }

          if (blk.type === "faq") {
            const faqItems =
              blk.items && blk.items.length > 0
                ? blk.items
                : faqs.map((f) => ({
                    title: f.question_i18n?.[lang] || f.question_i18n?.en || "",
                    desc: f.answer_i18n?.[lang] || f.answer_i18n?.en || "",
                  }));
            return (
              <FaqBlockRenderer
                key={blk.id}
                title={blk.title}
                items={faqItems}
              />
            );
          }

          if (blk.type === "testimonials") {
            return <TestimonialsSection key={blk.id} />;
          }

          if (blk.type === "cta") {
            return (
              <section
                key={blk.id}
                className="bg-[#071535] py-16 text-white"
              >
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center space-y-5">
                  {blk.title && (
                    <h2 className="text-2xl font-extrabold sm:text-4xl">
                      {blk.title}
                    </h2>
                  )}
                  {blk.subtitle && (
                    <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
                      {blk.subtitle}
                    </p>
                  )}
                  {blk.buttonLabel && (
                    <div className="pt-2">
                      <Link
                        href={blk.buttonHref || "/book"}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#A6162E] transition-colors"
                      >
                        <span>{blk.buttonLabel}</span>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                      </Link>
                    </div>
                  )}
                </div>
              </section>
            );
          }

          return null;
        })}
      </div>
    );
  }

  // Legacy Page Fallback
  const title = page.title_i18n?.[lang] || page.title_i18n?.en;
  const subtitle = page.subtitle_i18n?.[lang] || page.subtitle_i18n?.en;
  const ctaLabel =
    page.cta_label_i18n?.[lang] ||
    page.cta_label_i18n?.en ||
    "Free Consultation";
  const sections =
    (page.sections_i18n?.[lang]?.length
      ? page.sections_i18n[lang]
      : page.sections_i18n?.en) || [];

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-[#071535] text-white py-20">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={page.hero_image || "/images/hero-riyadh.jpg"}
            alt={title}
            className="h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071535]/90 to-[#0B1F4D]/75" />
        </div>
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
          <h1 className="text-3xl font-extrabold sm:text-5xl leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="max-w-2xl text-base text-slate-200 sm:text-lg leading-relaxed">
              {subtitle}
            </p>
          )}
          <div className="pt-2">
            <Link
              href={page.cta_href || "/book"}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#A6162E]"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#F6F8FB] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              {sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-3"
                >
                  <div className="flex items-center gap-2.5 text-[#0B1F4D]">
                    <CheckCircle2 className="h-5 w-5 text-[#C81E3A] shrink-0" />
                    <h2 className="text-lg font-extrabold">{sec.heading}</h2>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                    {sec.body}
                  </p>
                </div>
              ))}
            </div>
            <div className="lg:col-span-6">
              <QuoteForm sourcePage={`/p/${page.slug}`} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
