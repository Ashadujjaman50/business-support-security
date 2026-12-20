"use client";

import React, { useState } from "react";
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
  Globe,
  Calendar,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { Lang } from "@/lib/translations";

const LANG_OPTIONS: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हिन्दी" },
  { code: "ur", label: "اردو" },
];

const EXTRA_NAV: Record<Lang, { blog: string; book: string }> = {
  en: { blog: "Insights", book: "Book Meeting" },
  hi: { blog: "ब्लॉग", book: "मीटिंग बुक करें" },
  ur: { blog: "بلاگ", book: "میٹنگ بک کریں" },
};

export function Header() {
  const { lang, setLang, t } = useLanguage();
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
      <div className="bg-[#071535] text-slate-200 border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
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
            <span className="hidden lg:inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-[#E8475F]" />
              <span>{t.topbar.location}</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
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

      {/* Main Navigation Bar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-[#E3E8F2] shadow-[0_1px_12px_rgba(11,31,77,0.05)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
            <BrandLogo variant="light" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#FDF2F4] text-[#C81E3A]"
                      : "text-[#0D1B36] hover:bg-slate-100 hover:text-[#0B1F4D]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language Switcher + Book + Quote CTA */}
          <div className="hidden lg:flex items-center gap-2.5">
            <div
              className="inline-flex items-center rounded-lg border border-[#E3E8F2] bg-[#F6F8FB] p-1"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-500" />
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    lang === opt.code
                      ? "bg-[#0B1F4D] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#0B1F4D]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Link
              href="/book"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B1F4D]/20 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 transition-colors"
            >
              <Calendar className="h-3.5 w-3.5 text-[#C81E3A]" />
              <span>{extra.book}</span>
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#A6162E] transition-colors"
            >
              <span>{t.nav.cta}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="inline-flex items-center rounded-lg border border-[#E3E8F2] bg-[#F6F8FB] p-0.5">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                    lang === opt.code
                      ? "bg-[#0B1F4D] text-white"
                      : "text-slate-600"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E3E8F2] text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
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
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                      active
                        ? "bg-[#FDF2F4] text-[#C81E3A]"
                        : "text-[#0D1B36] hover:bg-slate-50"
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
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0B1F4D]/20 px-4 py-2.5 text-sm font-semibold text-[#0B1F4D]"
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
