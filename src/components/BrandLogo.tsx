import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
}

export function BrandLogo({ variant = "light", compact = false }: BrandLogoProps) {
  const isDark = variant === "dark";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* Official BS Logo */}
      <div
        className={`relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white p-1 shadow-xs ${
          isDark ? "border-white/20" : "border-[#0B1F4D]/12"
        }`}
      >
        <Image
          src="/images/logo.jpg"
          alt="Business Support and Security Logo"
          width={44}
          height={44}
          priority
          className="h-full w-full object-contain"
        />
      </div>

      {!compact && (
        <div className="flex flex-col leading-tight text-left" dir="ltr">
          <span
            className={`text-[15px] font-extrabold tracking-tight ${
              isDark ? "text-white" : "text-[#0B1F4D]"
            }`}
          >
            <span className="text-[#C81E3A]">BUSINESS</span>{" "}
            <span>SUPPORT</span>
          </span>
          <span
            className={`text-[10.5px] font-semibold uppercase tracking-[0.14em] ${
              isDark ? "text-slate-300" : "text-slate-500"
            }`}
          >
            &amp; SECURITY · RIYADH
          </span>
        </div>
      )}
    </div>
  );
}
