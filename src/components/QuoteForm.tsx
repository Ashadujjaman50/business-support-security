"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { trackConversion } from "@/lib/analytics";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function QuoteForm({ sourcePage = "/" }: { sourcePage?: string }) {
  const { lang, t } = useLanguage();
  const { services, settings } = useSiteData();

  const serviceOptions =
    services.length > 0
      ? services.map((s) => s.title_i18n?.[lang] || s.title_i18n?.en || s.slug)
      : t.servicesSection.items.map((s) => s.title);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    nationality: "",
    service: serviceOptions[0] || "Parent Company & MISA License",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    // Capture UTM parameters from URL if present
    const utmParams: Record<string, string> = {};
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      for (const k of ["utm_source", "utm_medium", "utm_campaign", "gclid", "fbclid"]) {
        const val = sp.get(k);
        if (val) utmParams[k] = val;
      }
    }

    try {
      const res = await fetch("/api/v1/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          sourcePage,
          utmParams,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request.");
        setSubmitting(false);
        return;
      }

      const sendTo =
        settings.marketing.googleAdsId && settings.marketing.googleAdsConversionLabel
          ? `${settings.marketing.googleAdsId}/${settings.marketing.googleAdsConversionLabel}`
          : undefined;

      trackConversion(
        "generate_lead",
        { service: formData.service, source_page: sourcePage },
        sendTo
      );

      setSubmitted(true);
    } catch {
      setError("Network error. Please try again or contact us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = [
    `Hello Business Support and Security,`,
    `Name: ${formData.name}`,
    `Phone/WhatsApp: ${formData.phone}`,
    formData.email ? `Email: ${formData.email}` : null,
    formData.nationality ? `Nationality: ${formData.nationality}` : null,
    `Service Needed: ${formData.service}`,
    formData.message ? `Details: ${formData.message}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const waNum = settings.contact.whatsappNumber || "966550366874";
  const whatsappUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(
    whatsappText
  )}`;

  if (submitted) {
    return (
      <div className="rounded-2xl border border-[#E3E8F2] bg-white p-8 shadow-sm text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-[#0B1F4D]">
            {t.quoteSection.successTitle}
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {t.quoteSection.successDesc}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackConversion("whatsapp_click", { source: "quote_success" })
            }
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1ebe5d] transition-colors"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>{t.quoteSection.openWhatsappBtn}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFormData({
                name: "",
                phone: "",
                email: "",
                nationality: "",
                service: serviceOptions[0] || "Parent Company & MISA License",
                message: "",
              });
            }}
            className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-[#E3E8F2] px-5 py-3 text-sm font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
          >
            {t.quoteSection.resetBtn}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#E3E8F2] bg-white p-6 sm:p-8 shadow-sm space-y-5"
    >
      <div className="border-b border-[#E3E8F2] pb-4">
        <h3 className="text-lg font-bold text-[#0B1F4D]">
          {t.quoteSection.formTitle}
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          {t.quoteSection.whatsappSubmitNote}
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#0D1B36] mb-1.5">
            {t.quoteSection.fields.name} *
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder={t.quoteSection.fields.namePlaceholder}
            className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm text-[#0D1B36] placeholder:text-slate-400 focus:border-[#0B1F4D] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0D1B36] mb-1.5">
            {t.quoteSection.fields.phone} *
          </label>
          <input
            type="tel"
            required
            dir="ltr"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder={t.quoteSection.fields.phonePlaceholder}
            className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm text-[#0D1B36] placeholder:text-slate-400 focus:border-[#0B1F4D] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0D1B36] mb-1.5">
            {t.quoteSection.fields.email}
          </label>
          <input
            type="email"
            dir="ltr"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder={t.quoteSection.fields.emailPlaceholder}
            className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm text-[#0D1B36] placeholder:text-slate-400 focus:border-[#0B1F4D] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0D1B36] mb-1.5">
            {t.quoteSection.fields.nationality}
          </label>
          <input
            type="text"
            value={formData.nationality}
            onChange={(e) =>
              setFormData({ ...formData, nationality: e.target.value })
            }
            placeholder={t.quoteSection.fields.nationalityPlaceholder}
            className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm text-[#0D1B36] placeholder:text-slate-400 focus:border-[#0B1F4D] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0D1B36] mb-1.5">
          {t.quoteSection.fields.service}
        </label>
        <select
          value={formData.service}
          onChange={(e) => setFormData({ ...formData, service: e.target.value })}
          className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm text-[#0D1B36] focus:border-[#0B1F4D] focus:bg-white focus:outline-none"
        >
          {serviceOptions.map((label) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0D1B36] mb-1.5">
          {t.quoteSection.fields.message}
        </label>
        <textarea
          rows={3}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder={t.quoteSection.fields.messagePlaceholder}
          className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm text-[#0D1B36] placeholder:text-slate-400 focus:border-[#0B1F4D] focus:bg-white focus:outline-none resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#C81E3A] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#A6162E] disabled:opacity-60 transition-colors cursor-pointer"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? "Submitting..." : t.quoteSection.submitBtn}</span>
      </button>
    </form>
  );
}
