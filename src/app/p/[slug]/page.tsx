"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { QuoteForm } from "@/components/QuoteForm";

export default function DynamicLandingPage() {
  const params = useParams<{ slug: string }>();
  const { lang } = useLanguage();
  const { pages } = useSiteData();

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

  const title = page.title_i18n?.[lang] || page.title_i18n?.en;
  const subtitle = page.subtitle_i18n?.[lang] || page.subtitle_i18n?.en;
  const ctaLabel =
    page.cta_label_i18n?.[lang] ||
    page.cta_label_i18n?.en ||
    "Book Free Consultation";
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
            className="h-full w-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071535]/95 to-[#0B1F4D]/80" />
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
