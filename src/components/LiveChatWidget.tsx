"use client";

import React, { useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, X, Send, MessageCircle, Calendar } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useSiteData } from "@/lib/site-data";
import { trackConversion } from "@/lib/analytics";

interface ChatMsg {
  role: "bot" | "user";
  text: string;
  action?: string;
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
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "bot",
      text:
        liveChat.welcomeMessage ||
        "Welcome to Business Support & Security (Riyadh). Ask us about MISA, CR, VAT, Qiwa, or book a consultation!",
    },
  ]);

  // Hide floating widgets inside Admin CMS
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const showLiveChat = Boolean(liveChat.enabled);
  const showWhatsApp = liveChat.whatsappEnabled ?? true;

  if (!showLiveChat && !showWhatsApp) {
    return null;
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, lang }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text:
            data.reply ||
            "Thank you! Please message our Riyadh team on WhatsApp (+966 55 036 6874) for an immediate answer.",
          action: data.suggestedAction,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Please connect with our Riyadh desk directly on WhatsApp (+966 55 036 6874).",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const whatsappHref = `https://wa.me/${waNum}?text=${encodeURIComponent(
    "Hello Business Support and Security, I want to inquire about Saudi Arabia company formation."
  )}`;

  const isBuiltinChat = showLiveChat && liveChat.provider === "builtin";
  const isTawk =
    showLiveChat &&
    liveChat.provider === "tawk" &&
    Boolean(liveChat.tawkPropertyId) &&
    Boolean(liveChat.tawkWidgetId);
  const isCrisp =
    showLiveChat &&
    liveChat.provider === "crisp" &&
    Boolean(liveChat.crispWebsiteId);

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
        <div className="fixed bottom-20 end-5 z-50 w-[340px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-[#E3E8F2] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#0B1F4D] px-4 py-3 text-white">
            <div>
              <p className="text-xs font-bold">BS Security · Riyadh Desk</p>
              <p className="text-[11px] text-emerald-300">
                ● Live Advisory &amp; Smart Assistant
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Live Chat"
              className="rounded-md p-1 hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="max-h-72 overflow-y-auto bg-[#F6F8FB] p-3.5 space-y-2.5">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2 text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#C81E3A] text-white"
                      : "border border-[#E3E8F2] bg-white text-[#0D1B36]"
                  }`}
                >
                  {m.text}
                </div>
                {m.action && (
                  <Link
                    href={m.action}
                    onClick={() => setOpen(false)}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#0B1F4D] hover:text-[#C81E3A]"
                  >
                    <Calendar className="h-3 w-3" />
                    <span>Book Free Consultation →</span>
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-[#E3E8F2] bg-white p-2.5 space-y-2">
            <form onSubmit={handleSend} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about MISA, CR, VAT..."
                className="flex-1 rounded-lg border border-[#D8E0EE] px-3 py-2 text-xs focus:border-[#0B1F4D] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1F4D] text-white hover:bg-[#071535] cursor-pointer"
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
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Switch to Human on WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Floating Buttons (Independent Live Chat & WhatsApp) */}
      {(isBuiltinChat || showWhatsApp) && (
        <div className="fixed bottom-5 end-5 z-50 flex items-center gap-2">
          {isBuiltinChat && (
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-label="Open Live Chat"
              className="inline-flex items-center gap-2 rounded-full bg-[#0B1F4D] px-4 py-3 text-xs font-semibold text-white shadow-lg hover:bg-[#071535] transition-transform hover:scale-105 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4 text-[#FF5C72]" />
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
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(37,211,102,0.35)] hover:bg-[#1ebe5d] transition-transform hover:scale-105"
            >
              <MessageCircle className="h-4 w-4 fill-white text-white" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          )}
        </div>
      )}
    </>
  );
}
