"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, ArrowRight, MessageCircle } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { trackConversion } from "@/lib/analytics";

export function Footer() {
  const { lang, t } = useLanguage();
  const { services, settings } = useSiteData();
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const c = settings.contact;
  const phoneHref = `tel:${(c.phoneDisplay || "+966567212193").replace(/[^0-9+]/g, "")}`;
  const waHref = `https://wa.me/${c.whatsappNumber || "966550366874"}`;

  const displayServices =
    services.length > 0
      ? services.slice(0, 6).map((s) => ({
          id: s.slug,
          title: s.title_i18n?.[lang] || s.title_i18n?.en || s.slug,
        }))
      : t.servicesSection.items.map((s) => ({ id: s.id, title: s.title }));

  return (
    <footer className="bg-[#071535] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Contact */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo variant="dark" />
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              {t.footer.bio}
            </p>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#E8475F] mt-0.5" />
                <span>{c.address}</span>
              </div>
              <a
                href={phoneHref}
                className="flex items-center gap-2.5 hover:text-white transition-colors"
                dir="ltr"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#E8475F]" />
                <span>{c.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${c.email}`}
                className="flex items-center gap-2.5 hover:text-white transition-colors"
                dir="ltr"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#E8475F]" />
                <span>{c.email}</span>
              </a>
            </div>

            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[
                { label: "Facebook", href: c.socials.facebook },
                { label: "Instagram", href: c.socials.instagram },
                { label: "TikTok", href: c.socials.tiktok },
                { label: "YouTube", href: c.socials.youtube },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#C81E3A] hover:bg-[#C81E3A] hover:text-white transition-colors"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link href="/process" className="hover:text-white transition-colors">
                  {t.nav.process}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  Insights / Blog
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-white transition-colors">
                  Book Consultation
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Core Services */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              {t.footer.coreServices}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {displayServices.map((svc) => (
                <li key={svc.id}>
                  <Link
                    href={`/services#${svc.id}`}
                    className="hover:text-white transition-colors"
                  >
                    {svc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Advisory Desk Box */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-white/15 bg-[#0B1F4D] p-5 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {t.footer.advisoryDesk}
              </div>
              <div>
                <h4 className="text-base font-bold text-white">
                  {t.footer.advisoryTitle}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {t.footer.advisoryDesc}
                </p>
              </div>
              <div className="flex flex-col gap-2.5 pt-1">
                <Link
                  href="/book"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#A6162E] transition-colors"
                >
                  <span>{t.footer.requestConsult}</span>
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </Link>
                <a
                  href={`${waHref}?text=${encodeURIComponent(
                    "Hello Business Support and Security, I would like a consultation for Saudi company formation."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackConversion("whatsapp_click", { source: "footer" })
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-600 hover:border-emerald-600 transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>{t.footer.chatWhatsapp}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 {t.footer.rights}</p>
          <div className="flex items-center gap-4">
            <span dir="ltr">Al Futah, Riyadh · Saudi Arabia</span>
            <Link
              href="/admin"
              className="text-slate-400 hover:text-white transition-colors"
            >
              Admin CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
