"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Menu,
  X,
  ArrowRight,
  Calendar,
  ChevronDown,
  Check,
  Trophy,
  Users,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { COMPANY, Lang } from "@/lib/translations";

function FlagIcon({ code }: { code: Lang }) {
  if (code === "bn") {
    return (
      <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px] shrink-0 shadow-2xs" aria-hidden="true">
        <rect width="24" height="16" fill="#006A4E" />
        <circle cx="10.5" cy="8" r="4.5" fill="#F42A41" />
      </svg>
    );
  }
  if (code === "ar") {
    return (
      <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px] shrink-0 shadow-2xs" aria-hidden="true">
        <rect width="24" height="16" fill="#006C35" />
        <rect x="6" y="4.5" width="12" height="2" rx="1" fill="#FFFFFF" />
        <rect x="7.5" y="8" width="9" height="1.4" rx="0.7" fill="#FFFFFF" />
        <path d="M6 11.2h12v1.2H6z" fill="#FFFFFF" />
      </svg>
    );
  }
  if (code === "hi") {
    return (
      <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px] shrink-0 shadow-2xs border border-slate-200/70" aria-hidden="true">
        <rect width="24" height="5.33" y="0" fill="#FF9933" />
        <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
        <rect width="24" height="5.33" y="10.67" fill="#138808" />
        <circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" strokeWidth="0.9" />
      </svg>
    );
  }
  if (code === "ur") {
    return (
      <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px] shrink-0 shadow-2xs border border-slate-200/70" aria-hidden="true">
        <rect width="24" height="16" fill="#01411C" />
        <rect width="6" height="16" fill="#FFFFFF" />
        <circle cx="15" cy="8" r="3.6" fill="#FFFFFF" />
        <circle cx="16.2" cy="7.2" r="3" fill="#01411C" />
        <polygon points="16.5,5.2 17,6.3 18.1,6.4 17.2,7.1 17.5,8.2 16.5,7.6 15.5,8.2 15.8,7.1 14.9,6.4 16,6.3" fill="#FFFFFF" />
      </svg>
    );
  }
  // English (UK Flag)
  return (
    <svg viewBox="0 0 24 16" className="h-3.5 w-5 rounded-[2px] shrink-0 shadow-2xs border border-slate-200/70" aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="2.8" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
      <path d="M12 0v16M0 8h24" stroke="#FFFFFF" strokeWidth="4.4" />
      <path d="M12 0v16M0 8h24" stroke="#C8102E" strokeWidth="2.4" />
    </svg>
  );
}

const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "bn", label: "বাংলা" },
  { code: "ar", label: "العربية" },
  { code: "hi", label: "हिन्दी" },
  { code: "ur", label: "اردو" },
];

const EXTRA_NAV: Record<
  Lang,
  {
    blog: string;
    book: string;
    successStory: string;
    successStorySub: string;
    ourTeam: string;
    ourTeamSub: string;
  }
> = {
  en: {
    blog: "Insights",
    book: "Free Consultation",
    successStory: "Success Story",
    successStorySub: "See how we helped a client",
    ourTeam: "Our Team",
    ourTeamSub: "Meet our consultants",
  },
  bn: {
    blog: "ব্লগ",
    book: "ফ্রি কনসালটেশন",
    successStory: "সাকসেস স্টোরি",
    successStorySub: "ক্লায়েন্টদের সফলতার গল্প",
    ourTeam: "আমাদের টিম",
    ourTeamSub: "আমাদের কনসালট্যান্টদের জানুন",
  },
  ar: {
    blog: "المقالات",
    book: "استشارة مجانية",
    successStory: "قصص النجاح",
    successStorySub: "كيف ساعدنا عملاءنا",
    ourTeam: "فريقنا",
    ourTeamSub: "تعرّف على مستشارينا",
  },
  hi: {
    blog: "ब्लॉग",
    book: "फ्री कंसल्टेशन",
    successStory: "सफलता की कहानी",
    successStorySub: "हमने क्लाइंट्स की कैसे मदद की",
    ourTeam: "हमारी टीम",
    ourTeamSub: "हमारे सलाहकारों से मिलें",
  },
  ur: {
    blog: "بلاگ",
    book: "مفت مشاورت",
    successStory: "کامیابی کی کہانی",
    successStorySub: "ہم نے کلائنٹس کی کیسے مدد کی",
    ourTeam: "ہماری ٹیم",
    ourTeamSub: "ہمارے کنسلٹنٹس سے ملیں",
  },
};

function LanguageDropdown() {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  const current =
    LANG_OPTIONS.find((opt) => opt.code === lang) || LANG_OPTIONS[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Language: ${current.label}`}
        className="inline-flex items-center gap-1.5 sm:gap-2 rounded-lg border border-[#E3E8F2] bg-[#F6F8FB] px-2 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold text-[#231f20] hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
      >
        <FlagIcon code={current.code} />
        <span className="hidden sm:inline">{current.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute end-0 mt-2 w-40 overflow-hidden rounded-xl border border-[#E3E8F2] bg-white py-1 shadow-lg z-50"
        >
          {LANG_OPTIONS.map((opt) => {
            const active = opt.code === lang;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  setLang(opt.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[#FDF2F4] text-[#C81E3A]"
                    : "text-[#231f20] hover:bg-[#F6F8FB]"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <FlagIcon code={opt.code} />
                  <span>{opt.label}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 text-[#C81E3A]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { lang, t } = useLanguage();
  const { settings } = useSiteData();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Admin portal renders its own top bar
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const extra = EXTRA_NAV[lang] || EXTRA_NAV.en;
  const phoneDisplay = settings.contact.phoneDisplay || "+966 56 721 2193";
  const phoneHref = `tel:${phoneDisplay.replace(/[^0-9+]/g, "")}`;
  const email = settings.contact.email || "businesssupportsecu@gmail.com";

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/services", label: t.nav.services },
    { href: "/process", label: t.nav.process },
    { href: "/about", label: t.nav.about },
    { href: "/blog", label: extra.blog },
    { href: "/contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top Utility Bar */}
      <div className="bg-[#003166] text-slate-200 border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3 py-2 md:py-0 md:h-9 text-[11px] sm:text-xs leading-none sm:px-6 lg:px-8">
          <div className="flex w-full md:w-auto flex-wrap items-center justify-between md:justify-start gap-x-5 gap-y-1">
            <a
              href={phoneHref}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              dir="ltr"
            >
              <Phone className="h-3.5 w-3.5 text-[#E8475F]" />
              <span>{phoneDisplay}</span>
            </a>
            <a
              href={`mailto:${email}`}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-white transition-colors"
              dir="ltr"
            >
              <Mail className="h-3.5 w-3.5 text-[#E8475F]" />
              <span>{email}</span>
            </a>
            <a
              href={COMPANY.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Open Riyadh Office in Google Maps"
              className="ml-auto md:ml-0 inline-flex items-center gap-1.5 text-slate-200 hover:text-white hover:underline underline-offset-4 transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-[#E8475F] shrink-0" />
              <span>{t.topbar.location}</span>
            </a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.topbar.hours}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {t.topbar.deskActive}
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar (Fixed Height across all languages) */}
      <div className="bg-white/95 backdrop-blur-md border-b border-[#E3E8F2] shadow-[0_1px_12px_rgba(11,31,77,0.05)]">
        <div className="mx-auto flex h-16 sm:h-[72px] max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center min-w-0 shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <BrandLogo variant="light" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
            {navLinks.map((link) => {
              if (link.href === "/about") {
                const aboutActive =
                  pathname?.startsWith("/about") ||
                  pathname?.startsWith("/success-story") ||
                  pathname?.startsWith("/our-team");
                return (
                  <div key={link.href} className="relative group">
                    <Link
                      href="/about"
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                        aboutActive
                          ? "bg-[#003166] text-white"
                          : "text-[#231f20] hover:bg-slate-100 hover:text-[#004894]"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" />
                    </Link>

                    {/* Dropdown Menu (Moaas-style) */}
                    <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 absolute left-0 top-full pt-2 z-50 w-72">
                      <div className="rounded-2xl border border-[#E3E8F2] bg-white p-2 shadow-xl space-y-1">
                        <Link
                          href="/success-story"
                          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                            pathname?.startsWith("/success-story")
                              ? "bg-[#FDF2F4]"
                              : "hover:bg-[#F6F8FB]"
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#C81E3A]">
                            <Trophy className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#004894]">
                              {extra.successStory}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {extra.successStorySub}
                            </p>
                          </div>
                        </Link>

                        <Link
                          href="/our-team"
                          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                            pathname?.startsWith("/our-team")
                              ? "bg-[#FDF2F4]"
                              : "hover:bg-[#F6F8FB]"
                          }`}
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FA] text-[#004894]">
                            <Users className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#004894]">
                              {extra.ourTeam}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {extra.ourTeamSub}
                            </p>
                          </div>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              }

              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[#003166] text-white"
                      : "text-[#231f20] hover:bg-slate-100 hover:text-[#004894]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language Dropdown + Free Consultation + Quote CTA */}
          <div className="hidden lg:flex items-center gap-2.5">
            <LanguageDropdown />

            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#004894]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#231f20] hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Calendar className="h-3.5 w-3.5 text-[#C81E3A]" />
              <span>{extra.book}</span>
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E3A] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#A6162E] transition-colors whitespace-nowrap"
            >
              <span>{t.nav.cta}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>

          {/* Mobile / Tablet Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <LanguageDropdown />

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E3E8F2] text-[#004894] hover:bg-slate-50 cursor-pointer shrink-0"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#E3E8F2] bg-white px-4 pb-5 pt-3 lg:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const active = pathname === link.href;
                if (link.href === "/about") {
                  return (
                    <div key={link.href} className="space-y-1">
                      <Link
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={`block rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                          active
                            ? "bg-[#003166] text-white"
                            : "text-[#231f20] hover:bg-slate-50"
                        }`}
                      >
                        {link.label}
                      </Link>
                      <div className="pl-4 flex flex-col gap-1 border-l-2 border-[#E3E8F2] ml-3.5">
                        <Link
                          href="/success-story"
                          onClick={() => setMobileOpen(false)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                            pathname?.startsWith("/success-story")
                              ? "bg-[#003166] text-white"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {extra.successStory}
                        </Link>
                        <Link
                          href="/our-team"
                          onClick={() => setMobileOpen(false)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                            pathname?.startsWith("/our-team")
                              ? "bg-[#003166] text-white"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {extra.ourTeam}
                        </Link>
                      </div>
                    </div>
                  );
                }
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? "bg-[#003166] text-white"
                        : "text-[#231f20] hover:bg-slate-50"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 pt-4 border-t border-[#E3E8F2] flex flex-col gap-2.5">
              <Link
                href="/book"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#004894]/20 px-4 py-2.5 text-sm font-semibold text-[#231f20]"
              >
                <Calendar className="h-4 w-4 text-[#C81E3A]" />
                <span>{extra.book}</span>
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <span>{t.nav.cta}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
