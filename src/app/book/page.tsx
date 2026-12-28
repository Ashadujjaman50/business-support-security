"use client";

import React, { useState } from "react";
import { Calendar, Clock, CheckCircle2, Video } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { trackConversion } from "@/lib/analytics";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

const TIME_SLOTS = [
  "10:00 AM AST",
  "12:00 PM AST",
  "02:30 PM AST",
  "05:00 PM AST",
  "07:30 PM AST",
  "09:00 PM AST",
];

const MEETING_TYPES = [
  "WhatsApp Video / Call",
  "Direct Phone Call",
  "In-Office (Al Futah, Riyadh)",
];

export default function BookAppointmentPage() {
  const { lang, t } = useLanguage();
  const { services, settings } = useSiteData();

  const serviceOptions =
    services.length > 0
      ? services.map((s) => s.title_i18n?.[lang] || s.title_i18n?.en || s.slug)
      : t.servicesSection.items.map((s) => s.title);

  const [form, setForm] = useState({
    clientName: "",
    phone: "",
    email: "",
    nationality: "",
    service: serviceOptions[0] || "Parent Company & MISA License",
    preferredDate: "",
    preferredSlot: TIME_SLOTS[1],
    meetingType: MEETING_TYPES[0],
    notes: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState(false);

  const copy: Record<string, { eyebrow: string; title: string; sub: string; btn: string; success: string; successSub: string }> = {
    en: {
      eyebrow: "FREE CONSULTATION",
      title: "Book a Free Saudi Business Setup Consultation",
      sub: "Choose your preferred date, Riyadh time slot (AST, UTC+3), and meeting format.",
      btn: "Confirm Free Consultation",
      success: "Consultation Scheduled!",
      successSub: "Your slot is saved with our Riyadh advisory desk. Tap below to receive instant WhatsApp confirmation.",
    },
    bn: {
      eyebrow: "ফ্রি কনসালটেশন",
      title: "ফ্রি সৌদি বিজনেস সেটআপ কনসালটেশন নিন",
      sub: "আপনার সুবিধাজনক তারিখ, রিয়াদ সময় (AST, UTC+3) এবং মিটিংয়ের ধরন নির্বাচন করুন।",
      btn: "ফ্রি কনসালটেশন নিশ্চিত করুন",
      success: "কনসালটেশন নির্ধারিত হয়েছে!",
      successSub: "আপনার সময়টি রিয়াদ ডেস্কে সংরক্ষিত হয়েছে। তাৎক্ষণিক WhatsApp নিশ্চিতকরণের জন্য নিচে ক্লিক করুন।",
    },
    ar: {
      eyebrow: "استشارة مجانية",
      title: "احجز استشارة مجانية لتأسيس شركتك بالسعودية",
      sub: "اختر التاريخ المناسب، التوقيت بتوقيت الرياض (AST, UTC+3)، وطريقة الاجتماع.",
      btn: "تأكيد الاستشارة المجانية",
      success: "تم حجز الاستشارة!",
      successSub: "تم حفظ موعدك لدى مكتب الرياض. اضغط أدناه لتأكيد الموعد فوراً عبر واتساب.",
    },
    hi: {
      eyebrow: "ऑनलाइन अपॉइंटमेंट बुकिंग",
      title: "फ्री सऊदी बिज़नेस सेटअप कंसल्टेशन बुक करें",
      sub: "अपनी पसंदीदा तारीख, रियाद समय स्लॉट (AST, UTC+3) और मीटिंग का तरीका चुनें।",
      btn: "अपॉइंटमेंट कन्फर्म करें",
      success: "अपॉइंटमेंट बुक हो गया!",
      successSub: "आपका स्लॉट हमारे रियाद डेस्क पर सेव हो गया है। तुरंत WhatsApp पुष्टि के लिए नीचे क्लिक करें।",
    },
    ur: {
      eyebrow: "آن لائن اپائنٹمنٹ بکنگ",
      title: "مفت سعودی بزنس سیٹ اپ مشاورت بک کریں",
      sub: "اپنی پسندیدہ تاریخ، ریاض ٹائم سلاٹ (AST, UTC+3) اور میٹنگ کا طریقہ منتخب کریں۔",
      btn: "اپائنٹمنٹ کنفرم کریں",
      success: "اپائنٹمنٹ بک ہو گئی!",
      successSub: "آپ کا وقت ہمارے ریاض ایڈوائزری ڈیسک میں محفوظ ہو گیا ہے۔ فوری واٹس ایپ تصدیق کے لیے نیچے کلک کریں۔",
    },
  };

  const c = copy[lang] || copy.en;
  const waNum = settings.contact.whatsappNumber || "966550366874";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to schedule appointment.");
        setSubmitting(false);
        return;
      }

      const sendTo =
        settings.marketing.googleAdsId && settings.marketing.googleAdsConversionLabel
          ? `${settings.marketing.googleAdsId}/${settings.marketing.googleAdsConversionLabel}`
          : undefined;
      trackConversion(
        "schedule_appointment",
        {
          service: form.service,
          preferred_date: form.preferredDate,
          meeting_type: form.meetingType,
        },
        sendTo
      );

      setBooked(true);
    } catch {
      setError("Network error while booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const waConfirmHref = `https://wa.me/${waNum}?text=${encodeURIComponent(
    `Hello Business Support & Security, I just booked a consultation:\nName: ${form.clientName}\nDate: ${form.preferredDate}\nTime: ${form.preferredSlot}\nType: ${form.meetingType}\nService: ${form.service}`
  )}`;

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-[#003166] text-white py-16 border-b border-white/10">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.appearance.bookBanner || "/images/hero-book.jpg"}
            alt="Private Executive Consultation"
            style={{
              objectPosition:
                settings.appearance.bookBannerPosition || "center 25%",
            }}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#003166]/82 via-[#004894]/62 to-[#231f20]/45 backdrop-blur-[2px] rtl:bg-gradient-to-l" />
        </div>
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-3 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF5C72]">
            {c.eyebrow}
          </p>
          <h1 className="text-3xl font-extrabold sm:text-5xl">{c.title}</h1>
          <p className="text-base text-slate-300">{c.sub}</p>
        </div>
      </section>

      <section className="bg-[#F6F8FB] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {booked ? (
            <div className="rounded-2xl border border-[#E3E8F2] bg-white p-10 text-center space-y-5 shadow-xs">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#004894]">
                {c.success}
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {c.successSub}
              </p>
              <div className="rounded-xl bg-[#F6F8FB] p-4 text-xs text-[#004894] font-semibold space-y-1">
                <p>
                  {form.preferredDate} · {form.preferredSlot} (Riyadh Time)
                </p>
                <p>{form.meetingType}</p>
              </div>
              <a
                href={waConfirmHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1ebe5d]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>Confirm on WhatsApp</span>
              </a>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#E3E8F2] bg-white p-6 sm:p-8 shadow-xs space-y-6"
            >
              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {t.quoteSection.fields.name} *
                  </label>
                  <input
                    required
                    value={form.clientName}
                    onChange={(e) =>
                      setForm({ ...form, clientName: e.target.value })
                    }
                    placeholder={t.quoteSection.fields.namePlaceholder}
                    className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {t.quoteSection.fields.phone} *
                  </label>
                  <input
                    required
                    dir="ltr"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+966 5X XXX XXXX"
                    className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {t.quoteSection.fields.email}
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="you@company.com"
                    className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {t.quoteSection.fields.service}
                  </label>
                  <select
                    value={form.service}
                    onChange={(e) =>
                      setForm({ ...form, service: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm"
                  >
                    {serviceOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold mb-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#ed1c28]" />
                    <span>Preferred Date *</span>
                  </label>
                  <input
                    type="date"
                    required
                    dir="ltr"
                    value={form.preferredDate}
                    onChange={(e) =>
                      setForm({ ...form, preferredDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold mb-1.5">
                    <Video className="h-3.5 w-3.5 text-[#ed1c28]" />
                    <span>Meeting Format</span>
                  </label>
                  <select
                    value={form.meetingType}
                    onChange={(e) =>
                      setForm({ ...form, meetingType: e.target.value })
                    }
                    className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm"
                  >
                    {MEETING_TYPES.map((mt) => (
                      <option key={mt} value={mt}>
                        {mt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold mb-2">
                  <Clock className="h-3.5 w-3.5 text-[#ed1c28]" />
                  <span>Preferred Time Slot (Riyadh AST, UTC+3)</span>
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setForm({ ...form, preferredSlot: slot })}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        form.preferredSlot === slot
                          ? "border-[#004894] bg-[#004894] text-white"
                          : "border-[#D8E0EE] bg-[#F9FBFE] text-[#231f20] hover:bg-slate-100"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Notes / Questions
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional details about your parent company or planned Saudi activity..."
                  className="w-full rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3.5 py-2.5 text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#ed1c28] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#c4141e] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                <span>{submitting ? "Booking..." : c.btn}</span>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
