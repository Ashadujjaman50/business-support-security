"use client";

import React, { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import {
  MessageSquare,
  X,
  Send,
  UserCheck,
  Globe,
  Star,
  RotateCcw,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { trackConversion } from "@/lib/analytics";
import { CHAT_COPY, CHAT_LANGUAGE_OPTIONS } from "@/lib/chat-copy";
import { WhatsAppIcon } from "./WhatsAppIcon";
import type { Lang } from "@/lib/translations";

interface ChatMessageRow {
  id: string;
  sender_type: "visitor" | "bot" | "agent";
  sender_name: string;
  message: string;
  created_at: string;
}

interface ChatSessionRow {
  id: string;
  visitor_token: string;
  lang: string;
  selected_service: string;
  status: string;
  assigned_name: string;
  rating?: number;
}

const TOKEN_STORAGE_KEY = "bs_visitor_token";

function toLang(val?: string): Lang {
  return val === "bn" || val === "ar" || val === "hi" || val === "ur"
    ? val
    : "en";
}

export function LiveChatWidget() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const { settings } = useSiteData();
  const liveChat = settings.liveChat;
  const waNum = settings.contact.whatsappNumber || "966550366874";

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [session, setSession] = useState<ChatSessionRow | null>(null);
  const [chosenChatLang, setChosenChatLang] = useState<Lang | null>(null);
  const [suggestedLang, setSuggestedLang] = useState<Lang | null>(null);
  const [restarting, setRestarting] = useState(false);
  const [hoverStar, setHoverStar] = useState(0);
  const [messages, setMessages] = useState<ChatMessageRow[]>([]);
  const tokenRef = useRef<string>("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeLang: Lang = session?.lang
    ? toLang(session.lang)
    : chosenChatLang || lang;
  const copy = CHAT_COPY[activeLang] || CHAT_COPY.en;

  const getVisitorToken = () => {
    if (tokenRef.current) return tokenRef.current;
    if (typeof window === "undefined") return "";
    let stored = localStorage.getItem(TOKEN_STORAGE_KEY) || "";
    if (!stored) {
      stored =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? `vis_${crypto.randomUUID()}`
          : `vis_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(TOKEN_STORAGE_KEY, stored);
    }
    tokenRef.current = stored;
    return stored;
  };

  const showLiveChat = Boolean(liveChat.enabled);
  const showWhatsApp = liveChat.whatsappEnabled ?? true;
  const isBuiltinChat = showLiveChat && liveChat.provider === "builtin";

  // Load & poll session while drawer is open
  useEffect(() => {
    if (!open || !isBuiltinChat || pathname?.startsWith("/admin")) {
      return;
    }

    let cancelled = false;
    const fetchSession = async () => {
      const currentToken = getVisitorToken();
      if (!currentToken) return;
      try {
        const res = await fetch(
          `/api/v1/chat/session?token=${encodeURIComponent(currentToken)}`,
          { cache: "no-store" }
        );
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (data.session) {
          setSession(data.session);
          if (data.session.lang) {
            setChosenChatLang(toLang(data.session.lang));
          }
          if (
            data.session.visitor_token &&
            data.session.visitor_token !== currentToken
          ) {
            tokenRef.current = data.session.visitor_token;
            localStorage.setItem(TOKEN_STORAGE_KEY, data.session.visitor_token);
          }
        }
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // Ignore transient network errors during poll
      }
    };

    fetchSession();
    const timer = setInterval(fetchSession, 4000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [open, isBuiltinChat, pathname]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, suggestedLang, chosenChatLang, restarting, session?.status, session?.rating]);

  // Hide floating widgets inside Admin CMS
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  if (!showLiveChat && !showWhatsApp) {
    return null;
  }

  const sendPayload = async (payload: {
    initLang?: Lang;
    confirmLang?: Lang;
    reopen?: boolean;
    rating?: number;
    selectedService?: string;
    message?: string;
  }) => {
    if (sending) return;
    setSending(true);
    const currentToken = getVisitorToken();
    try {
      const res = await fetch("/api/v1/chat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: currentToken,
          lang: activeLang,
          ...payload,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.session) {
          setSession(data.session);
          if (data.session.lang) {
            setChosenChatLang(toLang(data.session.lang));
          }
          if (data.session.visitor_token) {
            tokenRef.current = data.session.visitor_token;
            localStorage.setItem(TOKEN_STORAGE_KEY, data.session.visitor_token);
          }
        }
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
        if (data.suggestedLang) {
          setSuggestedLang(toLang(data.suggestedLang));
        } else if (payload.confirmLang) {
          setSuggestedLang(null);
        }
      }
    } finally {
      setSending(false);
    }
  };

  const handleChooseInitialLanguage = async (code: Lang) => {
    setChosenChatLang(code);
    const wasRestarting = restarting;
    setRestarting(false);
    await sendPayload({
      initLang: code,
      reopen: wasRestarting || session?.status === "CLOSED",
    });
  };

  const handleRate = async (stars: number) => {
    await sendPayload({ rating: stars });
  };

  const handleSelectService = async (serviceKey: string) => {
    await sendPayload({ selectedService: serviceKey });
  };

  const handleConfirmSwitch = async (accept: boolean) => {
    if (!suggestedLang) return;
    const target = suggestedLang;
    setSuggestedLang(null);
    if (accept) {
      await sendPayload({ confirmLang: target });
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    await sendPayload({ message: text });
  };

  const whatsappHref = `https://wa.me/${waNum}?text=${encodeURIComponent(
    "Hello Business Support and Security, I want to inquire about Saudi Arabia company formation."
  )}`;

  const isTawk =
    showLiveChat &&
    liveChat.provider === "tawk" &&
    Boolean(liveChat.tawkPropertyId) &&
    Boolean(liveChat.tawkWidgetId);
  const isCrisp =
    showLiveChat &&
    liveChat.provider === "crisp" &&
    Boolean(liveChat.crispWebsiteId);

  const isClosed = session?.status === "CLOSED" && !restarting;
  const needsLanguagePick =
    restarting || (!session && !chosenChatLang && messages.length === 0);
  const showServiceChoices =
    !needsLanguagePick &&
    !isClosed &&
    !session?.selected_service;

  return (
    <>
      {isTawk && (
        <Script id="tawk-to" strategy="afterInteractive">
          {`var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
          (function(){
            var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
            s1.async=true;
            s1.src='https://embed.tawk.to/${liveChat.tawkPropertyId}/${liveChat.tawkWidgetId}';
            s1.charset='UTF-8';
            s1.setAttribute('crossorigin','*');
            s0.parentNode.insertBefore(s1,s0);
          })();`}
        </Script>
      )}

      {isCrisp && (
        <Script id="crisp-chat" strategy="afterInteractive">
          {`window.$crisp=[];window.CRISP_WEBSITE_ID="${liveChat.crispWebsiteId}";
          (function(){d=document;s=d.createElement("script");
          s.src="https://client.crisp.chat/l.js";s.async=1;
          d.getElementsByTagName("head")[0].appendChild(s);})();`}
        </Script>
      )}

      {isBuiltinChat && open && (
        <div className="fixed bottom-20 right-5 z-50 w-[355px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-[#E3E8F2] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#004894] px-4 py-3 text-white">
            <div>
              <p className="text-xs font-bold">BS Security · Riyadh Desk</p>
              <p className="text-[11px] text-emerald-300">
                {session?.assigned_name
                  ? `● Connected: ${session.assigned_name}`
                  : "● Official Support & Live Desk"}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {!needsLanguagePick && (
                <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  <Globe className="h-3 w-3" />
                  {activeLang}
                </span>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Live Chat"
                className="rounded-md p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="relative max-h-80 overflow-y-auto bg-[#F6F8FB] p-3.5 space-y-2.5"
          >
            {/* Step 1: Choose Chat Language (only on brand new session before any messages) */}
            {!restarting && needsLanguagePick ? (
              <div className="space-y-2.5">
                <div className="rounded-xl border border-[#E3E8F2] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#231f20]">
                  Welcome to Business Support &amp; Security (Riyadh). Please
                  select your preferred chat language to continue:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CHAT_LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      disabled={sending}
                      onClick={() => handleChooseInitialLanguage(opt.code)}
                      className="rounded-lg border border-[#004894]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#004894] transition-colors hover:border-[#C81E3A] hover:bg-[#C81E3A] hover:text-white cursor-pointer disabled:opacity-50"
                    >
                      {opt.native}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Step 2: Official welcome message in chosen language */}
                {!restarting && (
                  <div className="flex flex-col items-start">
                    <div className="max-w-[90%] rounded-xl border border-[#E3E8F2] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#231f20]">
                      {copy.welcome}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Persisted conversation messages */}
            {messages.map((m) => {
              const isVisitor = m.sender_type === "visitor";
              const isAgent = m.sender_type === "agent";
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    isVisitor ? "items-end" : "items-start"
                  }`}
                >
                  {isAgent && (
                    <span className="mb-0.5 inline-flex items-center gap-1 text-[10px] font-bold text-[#004894]">
                      <UserCheck className="h-3 w-3 text-emerald-600" />
                      {m.sender_name || "Riyadh Advisor"}
                    </span>
                  )}
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-line ${
                      isVisitor
                        ? "bg-[#C81E3A] text-white"
                        : isAgent
                        ? "border border-emerald-200 bg-emerald-50 text-[#231f20]"
                        : "border border-[#E3E8F2] bg-white text-[#231f20]"
                    }`}
                  >
                    {m.message}
                  </div>
                </div>
              );
            })}

            {/* Restarting after closed chat: show language picker below history */}
            {restarting && (
              <div className="space-y-2.5 pt-2 border-t border-[#E3E8F2]">
                <div className="rounded-xl border border-[#E3E8F2] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#231f20]">
                  Please select your preferred chat language to start a new
                  conversation:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CHAT_LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      disabled={sending}
                      onClick={() => handleChooseInitialLanguage(opt.code)}
                      className="rounded-lg border border-[#004894]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#004894] transition-colors hover:border-[#C81E3A] hover:bg-[#C81E3A] hover:text-white cursor-pointer disabled:opacity-50"
                    >
                      {opt.native}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Guided Service Choices */}
            {showServiceChoices && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-semibold text-[#5A6782]">
                  {copy.chooseServicePrompt}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {copy.services.map((srv) => (
                    <button
                      key={srv.key}
                      type="button"
                      disabled={sending}
                      onClick={() => handleSelectService(srv.key)}
                      className="rounded-lg border border-[#004894]/20 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#004894] transition-colors hover:border-[#C81E3A] hover:bg-[#C81E3A] hover:text-white cursor-pointer disabled:opacity-50"
                    >
                      {srv.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Closed Chat Alert + Star Rating Feedback */}
            {isClosed && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-3.5 space-y-2.5 text-center">
                <p className="text-xs font-bold text-[#004894]">
                  {copy.closedAlert.title}
                </p>
                {!session?.rating ? (
                  <>
                    <p className="text-[11px] text-[#5A6782]">
                      {copy.closedAlert.ratePrompt}
                    </p>
                    <div className="flex items-center justify-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          disabled={sending}
                          onMouseEnter={() => setHoverStar(star)}
                          onMouseLeave={() => setHoverStar(0)}
                          onClick={() => handleRate(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-0.5 transition-transform hover:scale-110 cursor-pointer disabled:opacity-50"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= hoverStar
                                ? "fill-amber-400 text-amber-500"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-emerald-700">
                      {copy.closedAlert.thanks} (★ {session.rating}/5)
                    </p>
                    <button
                      type="button"
                      onClick={() => setRestarting(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#004894] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#003166] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{copy.closedAlert.startNewBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mid-chat Language Switch Confirmation Popup */}
            {suggestedLang && (
              <div className="rounded-xl border border-[#004894]/25 bg-white p-3 shadow-md space-y-2">
                <div className="flex items-start gap-2">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#C81E3A]" />
                  <p className="text-xs font-semibold text-[#231f20] leading-snug">
                    {CHAT_COPY[suggestedLang].switchPrompt.question}
                  </p>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => handleConfirmSwitch(false)}
                    className="rounded-lg border border-[#E3E8F2] px-2.5 py-1 text-[11px] font-semibold text-[#5A6782] hover:bg-slate-50 cursor-pointer"
                  >
                    {CHAT_COPY[suggestedLang].switchPrompt.no}
                  </button>
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => handleConfirmSwitch(true)}
                    className="rounded-lg bg-[#004894] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#003166] cursor-pointer"
                  >
                    {CHAT_COPY[suggestedLang].switchPrompt.yes}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[#E3E8F2] bg-white p-2.5 space-y-2">
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={needsLanguagePick || isClosed}
                placeholder={
                  isClosed
                    ? copy.closedAlert.title
                    : needsLanguagePick
                    ? "Please select a language above first..."
                    : copy.askContactPlaceholder
                }
                className="flex-1 rounded-lg border border-[#D8E0EE] px-3 py-2 text-xs focus:border-[#004894] focus:outline-none disabled:bg-slate-50"
              />
              <button
                type="submit"
                disabled={sending || needsLanguagePick || isClosed}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#004894] text-white hover:bg-[#003166] cursor-pointer disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
            {showWhatsApp && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversion("whatsapp_click", { source: "chat_widget" })
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#25D366] py-2 text-xs font-semibold text-white hover:bg-[#1ebe5d]"
              >
                <WhatsAppIcon className="h-5 w-5" />
                <span>WhatsApp Riyadh Desk</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Floating Buttons (Independent Live Chat & WhatsApp) */}
      {(isBuiltinChat || showWhatsApp) && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2" dir="ltr">
          {isBuiltinChat && (
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-label="Open Live Chat"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#004894] px-4 text-xs font-semibold text-white shadow-lg hover:bg-[#003166] transition-transform hover:scale-105 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4 shrink-0 text-[#FF5C72]" />
              <span className="hidden sm:inline">Live Chat</span>
            </button>
          )}

          {showWhatsApp && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              onClick={() =>
                trackConversion("whatsapp_click", { source: "floating_button" })
              }
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#25D366] px-4 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(37,211,102,0.35)] hover:bg-[#1ebe5d] transition-transform hover:scale-105"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </>
  );
}
