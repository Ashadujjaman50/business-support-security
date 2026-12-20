"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Building2,
  FileCheck2,
  Calculator,
  Users,
  Landmark,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  XCircle,
  Check,
  Briefcase,
  Globe2,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { trackConversion } from "@/lib/analytics";
import { QuoteForm } from "@/components/QuoteForm";
import { TestimonialsSection } from "@/components/TestimonialsSection";

const SERVICE_ICONS = [
  Building2,
  FileCheck2,
  Calculator,
  Users,
  Landmark,
  MapPin,
];

const AUDIENCE_ICONS = [Globe2, Briefcase, TrendingUp];

export default function HomePage() {
  const { lang, t } = useLanguage();
  const { services: dbServices, settings } = useSiteData();

  const heroImage = settings.appearance.heroImage || "/images/hero-riyadh.jpg";
  const advisoryImage =
    settings.appearance.advisoryImage || "/images/advisory-office.jpg";
  const contact = settings.contact;
  const phoneHref = `tel:${(contact.phoneDisplay || "+966567212193").replace(/[^0-9+]/g, "")}`;
  const waHref = `https://wa.me/${contact.whatsappNumber || "966550366874"}`;

  const servicesList =
    dbServices.length > 0
      ? dbServices.map((s) => ({
          id: s.slug,
          number: s.number_label,
          title: s.title_i18n?.[lang] || s.title_i18n?.en || s.slug,
          shortDesc: s.short_desc_i18n?.[lang] || s.short_desc_i18n?.en || "",
          bullets:
            (s.bullets_i18n?.[lang]?.length
              ? s.bullets_i18n[lang]
              : s.bullets_i18n?.en) || [],
          timeline: s.timeline_i18n?.[lang] || s.timeline_i18n?.en || "",
        }))
      : t.servicesSection.items;

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#071535] text-white">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroImage}
            alt="Riyadh Kingdom Centre Skyline"
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071535]/95 via-[#0B1F4D]/88 to-[#071535]/65 rtl:bg-gradient-to-l" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8 lg:py-26">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-slate-100 backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-[#E8475F]" />
                <span>{t.hero.badge}</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.12]">
                {t.hero.titleStart}
                <span className="text-[#FF5C72] underline decoration-[#C81E3A] decoration-4 underline-offset-8">
                  {t.hero.titleHighlight}
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#C81E3A]/25 hover:bg-[#A6162E] transition-colors"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20 transition-colors"
                >
                  <span>{t.hero.secondaryCta}</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-3 text-xs font-medium text-slate-200 sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  {t.hero.trust1}
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {t.hero.trust2}
                </span>
              </div>
            </div>

            {/* Right Column: Setup Journey Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl border border-white/15 bg-[#0B1F4D]/85 p-6 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                      {t.hero.transparentBadge}
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-white">
                      {t.hero.journeyTitle}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {t.hero.journeyStatus}
                  </span>
                </div>

                <ol className="mt-5 space-y-3.5">
                  {t.hero.journeySteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          step.done
                            ? "bg-emerald-500 text-white"
                            : "border border-white/25 bg-white/5 text-slate-300"
                        }`}
                      >
                        {step.done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white leading-snug">
                          {step.label}
                        </p>
                        <p className="text-xs text-slate-300">{step.sub}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C81E3A] text-white">
                      <FileCheck2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        {t.hero.issuedTitle}
                      </p>
                      <p className="text-[11px] text-slate-300">
                        {t.hero.issuedSub}
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. GOVERNMENT AUTHORITIES STRIP */}
      <section className="border-b border-[#E3E8F2] bg-white py-7">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.authorities.label}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {t.authorities.items.map((item) => (
              <span
                key={item}
                className="rounded-lg border border-[#E3E8F2] bg-[#F6F8FB] px-4 py-2 text-xs font-bold tracking-wide text-[#0B1F4D] sm:text-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TRACK RECORD METRICS BAR */}
      <section className="bg-[#F6F8FB] py-10 border-b border-[#E3E8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {t.metrics.items.map((m, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E3E8F2] bg-white p-5 text-center shadow-xs"
              >
                <p className="text-2xl font-extrabold text-[#0B1F4D] sm:text-3xl">
                  {m.value}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-600 sm:text-sm">
                  {m.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CORE SERVICES (CMS-DRIVEN) */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#C81E3A]">
                {t.servicesSection.eyebrow}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
                {t.servicesSection.title}
              </h2>
              <p className="mt-3 text-base text-slate-600">
                {t.servicesSection.subtitle}
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-lg border border-[#0B1F4D]/20 px-4 py-2.5 text-sm font-semibold text-[#0B1F4D] hover:bg-[#0B1F4D] hover:text-white transition-colors"
            >
              <span>{t.servicesSection.viewAll}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {servicesList.map((svc, idx) => {
              const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
              return (
                <div
                  key={svc.id}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E3E8F2] bg-white p-6 shadow-xs transition-all hover:border-[#0B1F4D]/35 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#C81E3A] group-hover:bg-[#C81E3A] group-hover:text-white transition-colors">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-extrabold tracking-wider text-slate-300">
                        {svc.number}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-[#0B1F4D]">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {svc.shortDesc}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-[#E3E8F2] pt-4">
                      {svc.bullets.map((b, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C81E3A] mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#E3E8F2] pt-4">
                    <span className="text-xs font-semibold text-slate-500">
                      {svc.timeline}
                    </span>
                    <Link
                      href={`/services#${svc.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F4D] hover:text-[#C81E3A] transition-colors"
                    >
                      <span>{t.servicesSection.explore}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. ABOUT / ADVISORY SPLIT SECTION */}
      <section className="bg-[#F6F8FB] py-20 border-y border-[#E3E8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-[#E3E8F2] bg-[#0B1F4D] shadow-lg aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={advisoryImage}
                  alt="Business Support and Security Riyadh Advisory"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/15 bg-[#071535]/90 p-4 text-white backdrop-blur-md">
                  <p className="text-sm font-bold">{t.aboutSection.imageBadgeTitle}</p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {t.aboutSection.imageBadgeSub}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#C81E3A]">
                  {t.aboutSection.eyebrow}
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
                  {t.aboutSection.title}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  {t.aboutSection.subtitle}
                </p>
              </div>

              <ul className="space-y-3">
                {t.aboutSection.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[#0D1B36]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#C81E3A] mt-0.5" />
                    <span className="font-medium leading-relaxed">{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F4D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#071535] transition-colors"
                >
                  <span>{t.aboutSection.ctaPrimary}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
                <Link
                  href="/process"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#0B1F4D]/20 bg-white px-5 py-3 text-sm font-semibold text-[#0B1F4D] hover:bg-slate-50 transition-colors"
                >
                  <span>{t.aboutSection.ctaSecondary}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMPARISON TABLE */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#C81E3A]">
              {t.comparison.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
              {t.comparison.title}
            </h2>
            <p className="mt-3 text-base text-slate-600">
              {t.comparison.subtitle}
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-[#E3E8F2] shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-start">
                <thead>
                  <tr className="bg-[#0B1F4D] text-white">
                    <th className="px-6 py-4 text-start text-xs font-bold uppercase tracking-wider w-1/4">
                      {t.comparison.colFeature}
                    </th>
                    <th className="px-6 py-4 text-start text-xs font-bold uppercase tracking-wider w-[37.5%] bg-[#071535]/60">
                      {t.comparison.colAlone}
                    </th>
                    <th className="px-6 py-4 text-start text-xs font-bold uppercase tracking-wider w-[37.5%] bg-[#C81E3A]">
                      {t.comparison.colWithUs}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E8F2] bg-white text-sm">
                  {t.comparison.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[#F9FBFE] transition-colors">
                      <td className="px-6 py-4 font-bold text-[#0B1F4D]">
                        {row.label}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <div className="flex items-start gap-2.5">
                          <XCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                          <span>{row.alone}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-[#0D1B36] bg-[#FDF2F4]/35">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                          <span>{row.withUs}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 7. 5-STEP PROCESS SECTION */}
      <section className="bg-[#071535] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF5C72]">
              {t.processSection.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {t.processSection.title}
            </h2>
            <p className="mt-3 text-base text-slate-300">
              {t.processSection.subtitle}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
            {t.processSection.steps.map((step) => (
              <div
                key={step.number}
                className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#0B1F4D]/80 p-5"
              >
                <div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#C81E3A] text-xs font-extrabold text-white">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-white leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {step.desc}
                  </p>
                </div>
                <div className="mt-4 border-t border-white/10 pt-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {t.processSection.deliverableLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-300">
                    {step.deliverable}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. WHO WE HELP */}
      <section className="bg-white py-20 border-b border-[#E3E8F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#C81E3A]">
              {t.audience.eyebrow}
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F4D] sm:text-4xl">
              {t.audience.title}
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.audience.cards.map((card, idx) => {
              const Icon = AUDIENCE_ICONS[idx % AUDIENCE_ICONS.length];
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#E3E8F2] bg-[#F6F8FB] p-7 space-y-4"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1F4D] text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0B1F4D]">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. TESTIMONIALS & CUSTOMER REVIEWS (CMS-DRIVEN) */}
      <TestimonialsSection />

      {/* 10. INLINE QUOTE & DIRECT CONTACT SECTION */}
      <section id="quote" className="bg-[#F6F8FB] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#C81E3A]">
                  {t.quoteSection.eyebrow}
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0B1F4D]">
                  {t.quoteSection.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {t.quoteSection.subtitle}
                </p>
              </div>

              <div className="space-y-3.5">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackConversion("whatsapp_click", { source: "home_contact" })
                  }
                  className="flex items-center gap-4 rounded-xl border border-[#E3E8F2] bg-white p-4 hover:border-emerald-500 transition-colors"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.quoteSection.whatsappLabel}
                    </p>
                    <p className="text-sm font-bold text-[#0B1F4D]" dir="ltr">
                      {contact.whatsappDisplay}
                    </p>
                  </div>
                </a>

                <a
                  href={phoneHref}
                  className="flex items-center gap-4 rounded-xl border border-[#E3E8F2] bg-white p-4 hover:border-[#0B1F4D] transition-colors"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#C81E3A]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.quoteSection.callLabel}
                    </p>
                    <p className="text-sm font-bold text-[#0B1F4D]" dir="ltr">
                      {contact.phoneDisplay}
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-4 rounded-xl border border-[#E3E8F2] bg-white p-4 hover:border-[#0B1F4D] transition-colors"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0B1F4D]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.quoteSection.emailLabel}
                    </p>
                    <p className="text-sm font-bold text-[#0B1F4D]" dir="ltr">
                      {contact.email}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-4 rounded-xl border border-[#E3E8F2] bg-white p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#0B1F4D]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.quoteSection.officeLabel}
                    </p>
                    <p className="text-sm font-bold text-[#0B1F4D]">
                      {contact.address}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-emerald-600" />
                      {t.quoteSection.hoursValue}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <QuoteForm sourcePage="/" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
