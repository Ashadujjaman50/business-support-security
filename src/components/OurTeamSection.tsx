"use client";

import React, { useMemo, useState } from "react";
import { Mail, Users } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import type { I18nText } from "@/lib/cms";
import type { Lang } from "@/lib/translations";

function pickText(obj: I18nText | undefined, lang: Lang): string {
  if (!obj) return "";
  return obj[lang] || obj.en || "";
}

const TEAM_LABELS: Record<
  Lang,
  { eyebrow: string; title: string; subtitle: string; all: string }
> = {
  en: {
    eyebrow: "Our Team",
    title: "Meet Our Riyadh Advisory & Compliance Experts",
    subtitle:
      "One accountable team of business setup consultants, ZATCA tax specialists, and PRO officers dedicated to your Saudi expansion.",
    all: "All Departments",
  },
  bn: {
    eyebrow: "আমাদের টিম",
    title: "আমাদের রিয়াদ অ্যাডভাইজরি ও কমপ্লায়েন্স বিশেষজ্ঞদের সাথে পরিচিত হোন",
    subtitle:
      "সৌদি আরবে আপনার ব্যবসা প্রতিষ্ঠা ও পরিচালনার জন্য আমাদের অভিজ্ঞ কনসালট্যান্ট, ভ্যাট/ZATCA বিশেষজ্ঞ ও PRO টিম।",
    all: "সব বিভাগ",
  },
  ar: {
    eyebrow: "فريقنا",
    title: "تعرّف على خبراء تأسيس الأعمال والالتزام في الرياض",
    subtitle:
      "فريق واحد متكامل من مستشاري تأسيس الشركات وخبراء الضرائب والعلاقات الحكومية لدعم توسعك في المملكة.",
    all: "جميع الأقسام",
  },
  hi: {
    eyebrow: "हमारी टीम",
    title: "हमारे रियाद सलाहकार और अनुपालन विशेषज्ञों से मिलें",
    subtitle:
      "सऊदी अरब में आपके व्यवसाय विस्तार के लिए व्यवसाय सेटअप सलाहकारों, कर विशेषज्ञों और PRO अधिकारियों की समर्पित टीम।",
    all: "सभी विभाग",
  },
  ur: {
    eyebrow: "ہماری ٹیم",
    title: "ہمارے ریاض ایڈوائزری اور کمپلائنس ماہرین سے ملیں",
    subtitle:
      "سعودی عرب میں آپ کے کاروبار کے قیام اور ترقی کے لیے بزنس سیٹ اپ کنسلٹنٹس، ٹیکس ماہرین اور PRO افسران کی ماہر ٹیم۔",
    all: "تمام شعبے",
  },
};

export function OurTeamSection() {
  const { lang } = useLanguage();
  const { teamMembers = [] } = useSiteData();
  const [selectedDept, setSelectedDept] = useState("ALL");

  const copy = TEAM_LABELS[lang] || TEAM_LABELS.en;

  const departments = useMemo(() => {
    const set = new Set<string>();
    for (const m of teamMembers) {
      if (m.department) set.add(m.department);
    }
    return Array.from(set);
  }, [teamMembers]);

  const filtered = useMemo(() => {
    if (selectedDept === "ALL") return teamMembers;
    return teamMembers.filter((m) => m.department === selectedDept);
  }, [teamMembers, selectedDept]);

  if (teamMembers.length === 0) return null;

  return (
    <section id="our-team" className="bg-white py-16 sm:py-20 border-t border-[#E3E8F2]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C81E3A]">
            {copy.eyebrow}
          </p>
          <h2 className="text-2xl font-extrabold text-[#004894] sm:text-3xl">
            {copy.title}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600">
            {copy.subtitle}
          </p>
        </div>

        {departments.length > 1 && (
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDept("ALL")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedDept === "ALL"
                  ? "bg-[#004894] text-white"
                  : "border border-[#E3E8F2] bg-[#F6F8FB] text-[#231f20] hover:bg-slate-100"
              }`}
            >
              {copy.all}
            </button>
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedDept === dept
                    ? "bg-[#C81E3A] text-white"
                    : "border border-[#E3E8F2] bg-[#F6F8FB] text-[#231f20] hover:bg-slate-100"
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((member) => {
            const roleText = pickText(member.role_i18n, lang);
            return (
              <div
                key={member.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3E8F2] bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F6F8FB]">
                  {member.photo_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={member.photo_url}
                      alt={member.name}
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#004894]/30">
                      <Users className="h-12 w-12" />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#004894] shadow-xs">
                    {member.department}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5 space-y-1.5">
                  <h3 className="text-base font-extrabold text-[#004894]">
                    {member.name}
                  </h3>
                  <p className="text-xs font-bold text-[#C81E3A]">
                    {roleText}
                  </p>
                  {member.email && (
                    <a
                      href={`mailto:${member.email}`}
                      className="pt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#004894] transition-colors truncate"
                      dir="ltr"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#004894]" />
                      <span className="truncate">{member.email}</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
