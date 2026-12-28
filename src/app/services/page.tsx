"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  ArrowRight,
  Building2,
  FileCheck2,
  Calculator,
  Users,
  Landmark,
  MapPin,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { trackConversion } from "@/lib/analytics";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

type CategoryFilter = "all" | "setup" | "tax" | "compliance";

const SERVICE_ICONS = [
  Building2,
  FileCheck2,
  Calculator,
  Users,
  Landmark,
  MapPin,
];

export default function ServicesPage() {
  const { lang, t } = useLanguage();
  const { services: dbServices, settings } = useSiteData();
  const [filter, setFilter] = useState<CategoryFilter>("all");

  const filterOptions: { key: CategoryFilter; label: string }[] = [
    { key: "all", label: t.servicesSection.filterAll },
    { key: "setup", label: t.servicesSection.filterSetup },
    { key: "tax", label: t.servicesSection.filterTax },
    { key: "compliance", label: t.servicesSection.filterCompliance },
  ];

  const allServices =
    dbServices.length > 0
      ? dbServices.map((s) => ({
          id: s.slug,
          number: s.number_label,
          category: s.category,
          title: s.title_i18n?.[lang] || s.title_i18n?.en || s.slug,
          shortDesc: s.short_desc_i18n?.[lang] || s.short_desc_i18n?.en || "",
          bullets:
            (s.bullets_i18n?.[lang]?.length
              ? s.bullets_i18n[lang]
              : s.bullets_i18n?.en) || [],
          authorities: s.authorities || [],
          timeline: s.timeline_i18n?.[lang] || s.timeline_i18n?.en || "",
        }))
      : t.servicesSection.items;

  const visibleServices =
    filter === "all"
      ? allServices
      : allServices.filter((s) => s.category === filter);

  const waNum = settings.contact.whatsappNumber || "966550366874";

  return (
    <div className="flex flex-col">
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-[#003166] text-white py-16 sm:py-20 border-b border-white/10">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.appearance.servicesBanner || "/images/hero-services.jpg"}
            alt="Riyadh Financial District"
            style={{
              objectPosition:
                settings.appearance.servicesBannerPosition || "center 25%",
            }}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003166]/82 via-[#004894]/62 to-[#231f20]/45 backdrop-blur-[2px] rtl:bg-gradient-to-l" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF5C72]">
              {t.servicesSection.eyebrow}
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t.servicesSection.title}
            </h1>
            <p className="text-base text-slate-300 sm:text-lg leading-relaxed">
              {t.servicesSection.subtitle}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            {filterOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilter(opt.key)}
                className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  filter === opt.key
                    ? "bg-[#C81E3A] text-white"
                    : "border border-white/20 bg-white/5 text-slate-200 hover:bg-white/15"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Services Detailed List */}
      <section className="bg-[#F6F8FB] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          {visibleServices.map((svc) => {
            const origIndex = allServices.findIndex((item) => item.id === svc.id);
            const Icon = SERVICE_ICONS[origIndex % SERVICE_ICONS.length];
            const waHref = `https://wa.me/${waNum}?text=${encodeURIComponent(
              `Hello Business Support and Security, I would like details about: ${svc.title}`
            )}`;

            return (
              <article
                key={svc.id}
                id={svc.id}
                className="scroll-mt-28 rounded-2xl border border-[#E3E8F2] bg-white p-6 sm:p-8 shadow-xs"
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#C81E3A]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                          {svc.number}
                        </span>
                        <h2 className="text-xl font-extrabold text-[#004894] sm:text-2xl">
                          {svc.title}
                        </h2>
                      </div>
                    </div>

                    <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                      {svc.shortDesc}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {svc.authorities.map((auth) => (
                        <span
                          key={auth}
                          className="rounded-md border border-[#004894]/15 bg-[#F6F8FB] px-3 py-1 text-xs font-bold text-[#004894]"
                        >
                          {auth}
                        </span>
                      ))}
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <Clock className="h-3.5 w-3.5" />
                        {t.servicesSection.timelineLabel}: {svc.timeline}
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-xl border border-[#E3E8F2] bg-[#F9FBFE] p-5 space-y-4">
                    <ul className="space-y-2.5">
                      {svc.bullets.map((b, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm text-[#231f20]"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C81E3A] mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-[#E3E8F2]">
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackConversion("whatsapp_click", { service: svc.id })
                        }
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1ebe5d] transition-colors"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        <span>{t.servicesSection.inquireWhatsapp}</span>
                      </a>
                      <Link
                        href="/book"
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#004894] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#003166] transition-colors"
                      >
                        <span>{t.nav.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
