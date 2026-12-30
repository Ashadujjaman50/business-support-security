"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  Globe,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { COMPANY } from "@/lib/translations";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { OurTeamSection } from "@/components/OurTeamSection";

export default function AboutPage() {
  const { t } = useLanguage();
  const { settings } = useSiteData();

  return (
    <div className="flex flex-col">
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-[#003166] text-white py-16 sm:py-20 border-b border-white/10">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.appearance.aboutBanner || "/images/hero-about.jpg"}
            alt="Riyadh Advisory Team"
            style={{
              objectPosition:
                settings.appearance.aboutBannerPosition || "center 22%",
            }}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003166]/82 via-[#004894]/62 to-[#231f20]/45 backdrop-blur-[2px] rtl:bg-gradient-to-l" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF5C72]">
              {t.aboutPage.heroEyebrow}
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t.aboutPage.heroTitle}
            </h1>
            <p className="text-base text-slate-300 sm:text-lg leading-relaxed">
              {t.aboutPage.heroSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Story & Image Split */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="text-2xl font-extrabold text-[#004894] sm:text-3xl">
                {t.aboutPage.missionTitle}
              </h2>
              <p className="text-base leading-relaxed text-slate-600">
                {t.aboutPage.missionDesc}
              </p>

              <div className="rounded-xl border border-[#E3E8F2] bg-[#F6F8FB] p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#004894]">
                  <MapPin className="h-4 w-4 text-[#C81E3A]" />
                  <span>{settings.contact.address || COMPANY.address}</span>
                </div>
                <p className="text-xs text-slate-600">
                  {settings.contact.hours || t.topbar.hours} ·{" "}
                  {settings.contact.whatsappDisplay || COMPANY.whatsappDisplay}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E3E8F2] shadow-lg">
                <Image
                  src="/images/advisory-office.jpg"
                  alt="Business Support and Security Office Riyadh"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-[#F6F8FB] py-16 sm:py-20 border-y border-[#E3E8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-[#004894] sm:text-3xl">
            {t.aboutPage.valuesTitle}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {t.aboutPage.values.map((val, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-3 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#C81E3A]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#004894]">
                    {val.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-600">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Team Section (Admin-Controlled) */}
      <OurTeamSection />

      {/* Multilingual Support Banner */}
      <section className="bg-[#F6F8FB] py-16 sm:py-20 border-t border-[#E3E8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#004894] p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Globe className="h-3.5 w-3.5" />
                <span>English · हिन्दी · اردو</span>
              </div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                {t.aboutPage.multilingualTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {t.aboutPage.multilingualDesc}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A6162E] transition-colors"
              >
                <span>{t.nav.cta}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <a
                href={`https://wa.me/${(settings.contact.whatsappNumber || COMPANY.whatsappNumber).replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600 hover:border-emerald-600 transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>{t.footer.chatWhatsapp}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
