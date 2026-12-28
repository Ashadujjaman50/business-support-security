import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  variant?: "light" | "dark";
  compact?: boolean;
}

export function BrandLogo({ variant = "light", compact = false }: BrandLogoProps) {
  const isDark = variant === "dark";

  return (
    <div
      dir="ltr"
      style={{
        fontFamily: "var(--font-jakarta), system-ui, sans-serif",
        lineHeight: 1.15,
      }}
      className="inline-flex items-center gap-2.5 sm:gap-3 select-none shrink-0"
    >
      {/* Official BS Transparent Logo (no background, no border) */}
      <div className="relative flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center bg-transparent">
        <Image
          src="/images/logo-mark.png"
          alt="Business Support and Security Logo"
          width={48}
          height={48}
          priority
          className="h-full w-full object-contain"
        />
      </div>

      {!compact && (
        <div className="flex flex-col leading-[1.15] text-left">
          <span
            className={`text-[13.5px] sm:text-[15px] font-extrabold tracking-tight whitespace-nowrap ${
              isDark ? "text-white" : "text-[#004894]"
            }`}
          >
            <span className="text-[#ed1c28]">BUSINESS</span>{" "}
            <span>SUPPORT</span>
          </span>
          <span
            className={`mt-0.5 text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.09em] sm:tracking-[0.14em] whitespace-nowrap ${
              isDark ? "text-slate-300" : "text-[#231f20]/70"
            }`}
          >
            &amp; SECURITY · RIYADH
          </span>
        </div>
      )}
    </div>
  );
}
