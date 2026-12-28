"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, ArrowRight, ExternalLink } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { COMPANY } from "@/lib/translations";

function SocialIcon({ name }: { name: "facebook" | "instagram" | "tiktok" | "youtube" }) {
  if (name === "facebook") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.89h-2.33v6.99A10 10 0 0 0 22 12Z" />
      </svg>
    );
  }
  if (name === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
      </svg>
    );
  }
  if (name === "tiktok") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.69a8.18 8.18 0 0 0 4.76 1.52V6.76a4.84 4.84 0 0 1-1-.07Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.56 12 3.56 12 3.56s-7.5 0-9.38.51A3.01 3.01 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.01 3.01 0 0 0 2.12-2.13A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.57V8.43L15.85 12 9.6 15.57Z" />
    </svg>
  );
}

export function Footer() {
  const { lang, t } = useLanguage();
  const { services, settings } = useSiteData();
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const c = settings.contact;
  const phoneHref = `tel:${(c.phoneDisplay || "+966567212193").replace(/[^0-9+]/g, "")}`;

  const displayServices =
    services.length > 0
      ? services.slice(0, 6).map((s) => ({
          id: s.slug,
          title: s.title_i18n?.[lang] || s.title_i18n?.en || s.slug,
        }))
      : t.servicesSection.items.map((s) => ({ id: s.id, title: s.title }));

  const socialItems: {
    key: "facebook" | "instagram" | "tiktok" | "youtube";
    label: string;
    href: string;
  }[] = [
    { key: "facebook", label: "Facebook", href: c.socials.facebook },
    { key: "instagram", label: "Instagram", href: c.socials.instagram },
    { key: "tiktok", label: "TikTok", href: c.socials.tiktok },
    { key: "youtube", label: "YouTube", href: c.socials.youtube },
  ].filter((item) => Boolean(item.href?.trim()));

  return (
    <footer className="bg-[#003166] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12 items-stretch">
          {/* Column 1: Brand, Contact & Social Icons */}
          <div className="lg:col-span-3 space-y-5">
            <BrandLogo variant="dark" />
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              {t.footer.bio}
            </p>
            <div className="space-y-2.5 text-sm">
              <a
                href={COMPANY.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 hover:text-white transition-colors"
              >
                <MapPin className="h-4 w-4 shrink-0 text-[#E8475F] mt-0.5" />
                <span>{c.address}</span>
              </a>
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

            {/* Social Links with Icons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {socialItems.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11.5px] font-medium text-slate-200 hover:border-[#ed1c28] hover:bg-[#ed1c28] hover:text-white transition-colors"
                >
                  <SocialIcon name={s.key} />
                  <span>{s.label}</span>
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
                  {t.footer.requestConsult}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Core Services + Advisory Desk Consultation Card */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-5">
            <div className="space-y-4">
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

            <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#0E265E] to-[#091A42] p-3.5 sm:p-4 space-y-2.5 shadow-md text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/15 px-3 py-1 text-[10.5px] font-semibold tracking-wide text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {t.footer.advisoryDesk}
              </div>
              <Link
                href="/book"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ed1c28] to-[#E12D4B] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#ed1c28]/30 hover:brightness-110 transition-all"
              >
                <span>{t.footer.requestConsult}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          {/* Column 4: Full-Height Wider Google Maps */}
          <div className="lg:col-span-4 flex">
            <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#004894] lg:h-full">
              <div className="h-[190px] sm:h-[210px] lg:h-auto lg:min-h-[220px] lg:flex-1 w-full bg-[#0A1B42]">
                <iframe
                  title="Business Support and Security Riyadh Office Map"
                  src={COMPANY.mapsEmbedUrl}
                  width="100%"
                  height="100%"
                  referrerPolicy="no-referrer-when-downgrade"
                  style={{ width: "100%", height: "100%", display: "block", border: 0 }}
                  className="block h-full w-full border-0"
                />
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-white/10 px-4 py-2.5 text-xs">
                <span className="font-semibold text-white truncate">
                  Al Futah, Riyadh
                </span>
                <a
                  href={COMPANY.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#FF5C72] hover:text-white shrink-0"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>{c.copyrightText?.trim() || `© 2026 ${t.footer.rights}`}</p>
          <div className="flex items-center gap-4">
            <a
              href={COMPANY.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
              dir="ltr"
            >
              Al Futah, Riyadh · Saudi Arabia
            </a>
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
