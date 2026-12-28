"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { COMPANY } from "@/lib/translations";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export default function ProcessPage() {
  const { t } = useLanguage();
  const { settings } = useSiteData();

  return (
    <div className="flex flex-col">
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-[#003166] text-white py-16 sm:py-20 border-b border-white/10">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.appearance.processBanner || "/images/hero-process.jpg"}
            alt="Saudi Company Formation Process"
            style={{
              objectPosition:
                settings.appearance.processBannerPosition || "center center",
            }}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003166]/82 via-[#004894]/62 to-[#231f20]/45 backdrop-blur-[2px] rtl:bg-gradient-to-l" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF5C72]">
              {t.processSection.eyebrow}
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t.processSection.title}
            </h1>
            <p className="text-base text-slate-300 sm:text-lg leading-relaxed">
              {t.processSection.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Detailed 5-Step Timeline */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
          {t.processSection.steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-[#E3E8F2] bg-[#F9FBFE] p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#004894] text-lg font-extrabold text-white">
                {step.number}
              </div>
              <div className="flex-1 space-y-2">
                <h2 className="text-xl font-extrabold text-[#004894]">
                  {step.title}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                  {step.desc}
                </p>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>
                      {t.processSection.deliverableLabel}: {step.deliverable}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Costly Mistakes We Help Founders Avoid */}
      <section className="bg-[#F6F8FB] py-16 sm:py-20 border-y border-[#E3E8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold text-[#004894] sm:text-3xl">
              {t.processSection.pitfallsTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              {t.processSection.pitfallsSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.processSection.pitfalls.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-3 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#ed1c28]">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#004894]">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-[#ed1c28] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#c4141e] transition-colors"
            >
              <span>{t.hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <a
              href={COMPANY.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#004894]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#004894] hover:bg-slate-50 transition-colors"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>{t.footer.chatWhatsapp}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
