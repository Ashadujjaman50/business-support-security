"use client";

import React, { useEffect, useState } from "react";
import { Check, CheckCircle2, FileCheck2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const STATUS_LABELS: Record<
  string,
  { onTrack: string; completed: string; done: string; inProgress: string; next: string }
> = {
  en: {
    onTrack: "On track",
    completed: "Completed",
    done: "Done",
    inProgress: "In progress",
    next: "Next",
  },
  bn: {
    onTrack: "চলমান",
    completed: "সম্পন্ন",
    done: "সম্পন্ন",
    inProgress: "চলছে",
    next: "পরবর্তী",
  },
  ar: {
    onTrack: "قيد التنفيذ",
    completed: "مكتمل",
    done: "تم",
    inProgress: "جارٍ الآن",
    next: "التالي",
  },
  hi: {
    onTrack: "प्रगति पर",
    completed: "पूर्ण",
    done: "पूर्ण",
    inProgress: "जारी है",
    next: "अगला",
  },
  ur: {
    onTrack: "جاری ہے",
    completed: "مکمل",
    done: "مکمل",
    inProgress: "جاری ہے",
    next: "اگلا",
  },
};

export function SetupJourneyCard() {
  const { lang, t } = useLanguage();
  const steps = t.hero.journeySteps;
  // activeStep: 0..4 means that step is "In progress"; 5 means all 5 are "Done" ("Completed")
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const delay = activeStep >= steps.length ? 3000 : 1800;
    const timer = setTimeout(() => {
      setActiveStep((prev) => (prev >= steps.length ? 0 : prev + 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [activeStep, steps.length]);

  const labels = STATUS_LABELS[lang] || STATUS_LABELS.en;
  const isAllDone = activeStep >= steps.length;

  return (
    <div className="relative rounded-2xl border border-white/25 bg-[#0B1F4D]/45 p-6 shadow-2xl backdrop-blur-lg">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
            {t.hero.transparentBadge}
          </p>
          <h2 className="mt-0.5 text-base font-bold text-white">
            {t.hero.journeyTitle}
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-300 ${
            isAllDone
              ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/40"
              : "bg-emerald-500/15 text-emerald-300"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full bg-emerald-400 ${
              isAllDone ? "" : "animate-ping"
            }`}
          />
          {isAllDone ? labels.completed : labels.onTrack}
        </span>
      </div>

      {/* Animated 5 Steps */}
      <ol className="mt-5 space-y-2.5">
        {steps.map((step, idx) => {
          const isDone = idx < activeStep;
          const isInProgress = idx === activeStep;

          return (
            <li
              key={idx}
              className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 transition-all duration-500 ${
                isInProgress
                  ? "bg-white/15 ring-1 ring-white/25 shadow-sm"
                  : isDone
                  ? "bg-white/5"
                  : "opacity-75"
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-500 ${
                    isDone
                      ? "bg-emerald-500 text-white scale-100"
                      : isInProgress
                      ? "bg-[#C81E3A] text-white ring-4 ring-[#C81E3A]/30 animate-pulse"
                      : "border border-white/25 bg-white/5 text-slate-300"
                  }`}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white leading-snug truncate">
                    {step.label}
                  </p>
                  <p className="text-xs text-slate-300 truncate">{step.sub}</p>
                </div>
              </div>

              <span
                className={`shrink-0 text-[11px] font-bold transition-colors duration-300 ${
                  isDone
                    ? "text-emerald-300"
                    : isInProgress
                    ? "text-[#FF7A8F]"
                    : "text-slate-400"
                }`}
              >
                {isDone
                  ? labels.done
                  : isInProgress
                  ? labels.inProgress
                  : labels.next}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Bottom Registered Highlight Box */}
      <div
        className={`mt-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 backdrop-blur-md transition-all duration-500 ${
          isAllDone
            ? "border-emerald-400/50 bg-emerald-500/20 shadow-lg shadow-emerald-500/15"
            : "border-white/20 bg-white/10"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C81E3A] text-white shadow-sm">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-white">{t.hero.issuedTitle}</p>
            <p className="text-[11px] text-slate-200">{t.hero.issuedSub}</p>
          </div>
        </div>
        <CheckCircle2
          className={`h-5 w-5 shrink-0 transition-transform duration-500 ${
            isAllDone ? "text-emerald-300 scale-110" : "text-emerald-400/70"
          }`}
        />
      </div>
    </div>
  );
}
