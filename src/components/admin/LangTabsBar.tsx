"use client";

import React from "react";
import { Languages, Loader2 } from "lucide-react";

export type AdminLang = "en" | "bn" | "ar" | "hi" | "ur";

export const ADMIN_LANGS: { code: AdminLang; label: string; rtl?: boolean }[] = [
  { code: "en", label: "English (EN)" },
  { code: "bn", label: "বাংলা (BN)" },
  { code: "ar", label: "العربية (AR)", rtl: true },
  { code: "hi", label: "हिन्दी (HI)" },
  { code: "ur", label: "اردو (UR)", rtl: true },
];

export function LangTabsBar({
  activeLang,
  onSelectLang,
  onAutoTranslate,
  translating,
}: {
  activeLang: AdminLang;
  onSelectLang: (lang: AdminLang) => void;
  onAutoTranslate: () => void;
  translating: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E3E8F2] bg-[#F6F8FB] p-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {ADMIN_LANGS.map((item) => {
          const active = activeLang === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => onSelectLang(item.code)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-[#0B1F4D] text-white shadow-xs"
                  : "bg-white text-[#0B1F4D] border border-[#E3E8F2] hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={translating}
        onClick={onAutoTranslate}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#A6162E] transition-colors cursor-pointer disabled:opacity-60"
      >
        {translating ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Languages className="h-3.5 w-3.5" />
        )}
        <span>
          {translating ? "Translating..." : "Auto-Translate from English"}
        </span>
      </button>
    </div>
  );
}
