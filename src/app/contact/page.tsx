"use client";

import React, { useState } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ChevronDown,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { COMPANY } from "@/lib/translations";
import { trackConversion } from "@/lib/analytics";
import { QuoteForm } from "@/components/QuoteForm";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export default function ContactPage() {
  const { lang, t } = useLanguage();
  const { faqs: dbFaqs, settings } = useSiteData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const contact = settings.contact;
  const phoneHref = `tel:${(contact.phoneDisplay || "+966567212193").replace(/[^0-9+]/g, "")}`;
  const waHref = `https://wa.me/${contact.whatsappNumber || "966550366874"}`;

  const faqsList =
    dbFaqs.length > 0
      ? dbFaqs.map((f) => ({
          q: f.question_i18n?.[lang] || f.question_i18n?.en || "",
          a: f.answer_i18n?.[lang] || f.answer_i18n?.en || "",
        }))
      : t.contactPage.faqs;

  return (
    <div className="flex flex-col">
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-[#003166] text-white py-16 sm:py-20 border-b border-white/10">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.appearance.contactBanner || "/images/hero-contact.jpg"}
            alt="Riyadh Corporate Reception"
            style={{
              objectPosition:
                settings.appearance.contactBannerPosition || "center 25%",
            }}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003166]/82 via-[#004894]/62 to-[#231f20]/45 backdrop-blur-[2px] rtl:bg-gradient-to-l" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF5C72]">
              {t.contactPage.heroEyebrow}
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              {t.contactPage.heroTitle}
            </h1>
            <p className="text-base text-slate-300 sm:text-lg leading-relaxed">
              {t.contactPage.heroSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Contact & Quote Form */}
      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversion("whatsapp_click", { source: "contact_page" })
                }
                className="flex items-center gap-4 rounded-xl border border-[#E3E8F2] bg-white p-5 hover:border-emerald-500 transition-colors"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <WhatsAppIcon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.quoteSection.whatsappLabel}
                  </p>
                  <p className="text-base font-bold text-[#231f20]" dir="ltr">
                    {contact.whatsappDisplay}
                  </p>
                </div>
              </a>

              <a
                href={phoneHref}
                className="flex items-center gap-4 rounded-xl border border-[#E3E8F2] bg-white p-5 hover:border-[#004894] transition-colors"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#ed1c28]">
                  <Phone className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.quoteSection.callLabel}
                  </p>
                  <p className="text-base font-bold text-[#231f20]" dir="ltr">
                    {contact.phoneDisplay}
                  </p>
                </div>
              </a>

              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-4 rounded-xl border border-[#E3E8F2] bg-white p-5 hover:border-[#004894] transition-colors"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#004894]/10 text-[#004894]">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {t.quoteSection.emailLabel}
                  </p>
                  <p className="text-sm font-bold text-[#231f20]" dir="ltr">
                    {contact.email}
                  </p>
                </div>
              </a>

              <div className="rounded-xl border border-[#E3E8F2] bg-white overflow-hidden">
                <a
                  href={COMPANY.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 p-5 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#004894]/10 text-[#004894]">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.quoteSection.officeLabel}
                    </p>
                    <p className="text-sm font-bold text-[#231f20] hover:underline">
                      {contact.address}
                    </p>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-emerald-600" />
                      {t.quoteSection.hoursValue}
                    </p>
                  </div>
                </a>
                <div className="aspect-[16/9] w-full border-t border-[#E3E8F2]">
                  <iframe
                    title="Business Support and Security Riyadh Map"
                    src={COMPANY.mapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <QuoteForm sourcePage="/contact" />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="bg-white py-16 sm:py-20 border-t border-[#E3E8F2]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-[#231f20] sm:text-3xl text-center">
            {t.contactPage.faqTitle}
          </h2>
          <div className="mt-8 space-y-3">
            {faqsList.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-[#E3E8F2] bg-[#F9FBFE] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-sm font-bold text-[#231f20] hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#ed1c28] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#E3E8F2] bg-white px-5 py-4 text-sm leading-relaxed text-slate-600">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
