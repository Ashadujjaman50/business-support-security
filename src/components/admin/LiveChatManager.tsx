"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Send,
  RefreshCw,
  UserCheck,
  Globe,
  CheckCircle2,
  Clock,
  Lock,
  Star,
} from "lucide-react";
import type { DbTeamUser } from "@/lib/cms";

export interface AdminChatSession {
  id: string;
  visitor_ip: string;
  visitor_token: string;
  lang: string;
  selected_service: string;
  visitor_name: string;
  visitor_phone: string;
  status: string;
  assigned_to: string;
  assigned_name: string;
  rating?: number;
  last_message_at: string;
  created_at: string;
  last_message?: string;
  last_sender_type?: string;
}

interface AdminChatMessage {
  id: string;
  session_id: string;
  sender_type: "visitor" | "bot" | "agent";
  sender_name: string;
  message: string;
  created_at: string;
}

const LANG_LABEL: Record<string, string> = {
  en: "EN",
  bn: "BN",
  ar: "AR",
  hi: "HI",
  ur: "UR",
};

export function LiveChatManager({
  initialSessions,
  team,
  isSuperAdmin,
  currentUserId,
  onSessionsChange,
}: {
  initialSessions: AdminChatSession[];
  team: DbTeamUser[];
  isSuperAdmin: boolean;
  currentUserId: string;
  onSessionsChange?: (sessions: AdminChatSession[]) => void;
}) {
  const [sessions, setSessions] = useState<AdminChatSession[]>(initialSessions);
  const [selectedId, setSelectedId] = useState<string>(
    initialSessions[0]?.id || ""
  );
  const [messages, setMessages] = useState<AdminChatMessage[]>([]);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/chat/admin", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.sessions)) {
        setSessions(data.sessions);
        onSessionsChange?.(data.sessions);
      }
    } catch {
      // ignore poll errors
    }
  }, [onSessionsChange]);

  const fetchMessages = useCallback(async (sessionId: string) => {
    if (!sessionId) return;
    try {
      const res = await fetch(`/api/v1/chat/admin/${sessionId}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    } catch {
      // ignore poll errors
    } finally {
      setLoadingMsgs(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/v1/chat/admin/${selectedId}`, {
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (Array.isArray(data.messages) && !cancelled) {
          setMessages(data.messages);
        }
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoadingMsgs(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const handleSelectSession = (id: string) => {
    setSelectedId(id);
    setLoadingMsgs(true);
    setErrorMsg("");
  };

  // Live 2.5s polling for sessions & active thread
  useEffect(() => {
    const timer = setInterval(() => {
      fetchSessions();
      if (selectedId) {
        fetchMessages(selectedId);
      }
    }, 2500);
    return () => clearInterval(timer);
  }, [selectedId, fetchSessions, fetchMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, selectedId]);

  const activeSession = sessions.find((s) => s.id === selectedId) || null;

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !replyText.trim() || sending) return;
    setSending(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/v1/chat/admin/${selectedId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: replyText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to send reply.");
      } else {
        setReplyText("");
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
        await fetchSessions();
      }
    } finally {
      setSending(false);
    }
  };

  const handleAssign = async (assignedTo: string) => {
    if (!selectedId) return;
    setErrorMsg("");
    const res = await fetch(`/api/v1/chat/admin/${selectedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignedTo }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErrorMsg(data.error || "Failed to assign chat.");
      return;
    }
    await fetchSessions();
  };

  const handleStatusToggle = async (nextStatus: "OPEN" | "CLOSED") => {
    if (!selectedId) return;
    setErrorMsg("");
    const res = await fetch(`/api/v1/chat/admin/${selectedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await fetchSessions();
    }
  };

  const isLockedToOther =
    Boolean(activeSession?.assigned_to) &&
    activeSession?.assigned_to !== currentUserId &&
    !isSuperAdmin;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0D1B36]">
            Live Chat Inbox ({sessions.length})
          </h2>
          <p className="text-xs text-[#5A6782]">
            IP-tracked visitor conversations. First moderator to reply
            automatically books the visitor slot, or Super Admin can assign.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            fetchSessions();
            if (selectedId) fetchMessages(selectedId);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] hover:bg-[#F6F8FB] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr] min-h-[540px]">
        {/* Left Pane: Visitor Sessions */}
        <div className="rounded-2xl border border-[#E3E8F2] bg-white overflow-hidden flex flex-col max-h-[600px]">
          <div className="border-b border-[#E3E8F2] bg-[#F6F8FB] px-4 py-2.5 text-xs font-bold text-[#0D1B36]">
            Visitor Conversations
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#EEF2F7]">
            {sessions.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#5A6782]">
                No live chat sessions yet. Visitor messages from the website
                widget will appear here.
              </div>
            ) : (
              sessions.map((s) => {
                const isSelected = s.id === selectedId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSession(s.id)}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      isSelected ? "bg-[#0B1F4D]/5" : "hover:bg-[#F6F8FB]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-[#0D1B36]">
                        {s.visitor_name || `Visitor · ${s.visitor_ip}`}
                      </span>
                      <span className="rounded bg-[#EEF2F7] px-1.5 py-0.5 text-[10px] font-bold text-[#0B1F4D]">
                        {LANG_LABEL[s.lang] || s.lang.toUpperCase()}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#5A6782]">
                      <span className="font-mono text-[10px]">
                        IP: {s.visitor_ip}
                      </span>
                      {s.selected_service && (
                        <span className="truncate rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                          {s.selected_service}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 truncate text-[11px] text-[#5A6782]">
                      {s.last_message || "Started chat session"}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[10px]">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                          s.status === "CLOSED"
                            ? "bg-slate-100 text-slate-600"
                            : s.assigned_to
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {s.status === "CLOSED" ? (
                          <CheckCircle2 className="h-2.5 w-2.5" />
                        ) : s.assigned_to ? (
                          <UserCheck className="h-2.5 w-2.5" />
                        ) : (
                          <Clock className="h-2.5 w-2.5" />
                        )}
                        {s.status === "CLOSED"
                          ? "CLOSED"
                          : s.assigned_name
                          ? `Booked: ${s.assigned_name}`
                          : "UNASSIGNED"}
                      </span>
                      {Boolean(s.rating && s.rating > 0) && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-600">
                          <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-500" />
                          {s.rating}/5
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Active Thread & Controls */}
        <div className="rounded-2xl border border-[#E3E8F2] bg-white overflow-hidden flex flex-col max-h-[600px]">
          {!activeSession ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-xs text-[#5A6782]">
              <MessageSquare className="mb-2 h-8 w-8 text-[#CBD5E1]" />
              Select a visitor conversation on the left to view messages and
              reply.
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E8F2] bg-[#F6F8FB] px-4 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[#0D1B36]">
                      {activeSession.visitor_name ||
                        `Visitor (${activeSession.visitor_ip})`}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-[#0B1F4D] border border-[#E3E8F2]">
                      <Globe className="h-3 w-3" />
                      {LANG_LABEL[activeSession.lang] ||
                        activeSession.lang.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5A6782]">
                    IP: {activeSession.visitor_ip}
                    {activeSession.visitor_phone
                      ? ` · Phone: ${activeSession.visitor_phone}`
                      : ""}
                    {activeSession.selected_service
                      ? ` · Service: ${activeSession.selected_service}`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isSuperAdmin && (
                    <select
                      value={activeSession.assigned_to || ""}
                      onChange={(e) => handleAssign(e.target.value)}
                      className="rounded-lg border border-[#D8E0EE] bg-white px-2.5 py-1.5 text-xs text-[#0D1B36]"
                      aria-label="Assign chat to moderator"
                    >
                      <option value="">Unassigned (First Reply Claims)</option>
                      {team
                        .filter((u) => u.is_active)
                        .map((u) => (
                          <option key={u.id} value={u.id}>
                            Assign: {u.name} ({u.role})
                          </option>
                        ))}
                    </select>
                  )}

                  {activeSession.status === "CLOSED" ? (
                    <button
                      type="button"
                      onClick={() => handleStatusToggle("OPEN")}
                      className="rounded-lg border border-[#E3E8F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
                    >
                      Reopen Chat
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStatusToggle("CLOSED")}
                      className="rounded-lg border border-[#E3E8F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Close Chat
                    </button>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4 space-y-3"
              >
                {loadingMsgs ? (
                  <p className="text-center text-xs text-[#5A6782]">
                    Loading conversation...
                  </p>
                ) : (
                  messages.map((m) => {
                    const isVisitor = m.sender_type === "visitor";
                    const isAgent = m.sender_type === "agent";
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${
                          isVisitor ? "items-start" : "items-end"
                        }`}
                      >
                        <span className="mb-0.5 text-[10px] font-semibold text-[#5A6782]">
                          {m.sender_name ||
                            (isVisitor
                              ? "Visitor"
                              : isAgent
                              ? "Advisor"
                              : "Auto Assistant")}
                        </span>
                        <div
                          className={`max-w-[78%] rounded-xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-line ${
                            isVisitor
                              ? "border border-[#E3E8F2] bg-white text-[#0D1B36]"
                              : isAgent
                              ? "bg-[#0B1F4D] text-white"
                              : "border border-amber-200 bg-amber-50 text-[#0D1B36]"
                          }`}
                        >
                          {m.message}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Reply Input */}
              <div className="border-t border-[#E3E8F2] bg-white p-3 space-y-2">
                {errorMsg && (
                  <p className="text-xs font-semibold text-[#C81E3A]">
                    {errorMsg}
                  </p>
                )}
                {activeSession.status === "CLOSED" ? (
                  <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      This chat is closed. Click <strong>Reopen Chat</strong>{" "}
                      above to re-enable replies.
                    </span>
                  </div>
                ) : isLockedToOther ? (
                  <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
                    <Lock className="h-3.5 w-3.5" />
                    <span>
                      This visitor slot is booked by{" "}
                      <strong>{activeSession.assigned_name}</strong>.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleReply} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={
                        activeSession.assigned_to
                          ? "Reply to visitor..."
                          : "Send first reply to claim & book this visitor..."
                      }
                      className="flex-1 rounded-lg border border-[#D8E0EE] px-3 py-2 text-xs focus:border-[#0B1F4D] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={sending || !replyText.trim()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a61730] cursor-pointer disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {activeSession.assigned_to ? "Send" : "Claim & Reply"}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
