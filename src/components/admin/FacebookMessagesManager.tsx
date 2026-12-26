"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Send,
  RefreshCw,
  UserCheck,
  CheckCircle2,
  Clock,
  Lock,
  MessageSquare,
} from "lucide-react";
import type { DbTeamUser } from "@/lib/cms";

export interface FbConversationRow {
  id: string;
  page_id: string;
  page_name: string;
  sender_psid: string;
  sender_name: string;
  status: string;
  assigned_to: string;
  assigned_name: string;
  last_message_at: string;
  last_message?: string;
  last_sender_type?: string;
}

interface FbMessageRow {
  id: string;
  conversation_id: string;
  sender_type: "visitor" | "agent";
  sender_name: string;
  message: string;
  attachment_type?: string;
  attachment_url?: string;
  created_at: string;
}

export function FacebookMessagesManager({
  team,
  isSuperAdmin,
  currentUserId,
  onConversationsChange,
}: {
  team: DbTeamUser[];
  isSuperAdmin: boolean;
  currentUserId: string;
  onConversationsChange?: (convs: FbConversationRow[]) => void;
}) {
  const [conversations, setConversations] = useState<FbConversationRow[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [messages, setMessages] = useState<FbMessageRow[]>([]);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/facebook/conversations", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.conversations)) {
        setConversations(data.conversations);
        onConversationsChange?.(data.conversations);
        setSelectedId((prev) => prev || data.conversations[0]?.id || "");
      }
    } finally {
      setLoading(false);
    }
  }, [onConversationsChange]);

  const fetchMessages = useCallback(async (convId: string) => {
    if (!convId) return;
    try {
      const res = await fetch(`/api/v1/facebook/conversations/${convId}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    } catch {
      // ignore poll errors
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/v1/facebook/conversations/${selectedId}`, {
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (Array.isArray(data.messages) && !cancelled) {
          setMessages(data.messages);
        }
      } catch {
        // ignore
      }
    })();
    const timer = setInterval(() => {
      fetchConversations();
      fetchMessages(selectedId);
    }, 2500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [selectedId, fetchConversations, fetchMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, selectedId]);

  const activeConv =
    conversations.find((c) => c.id === selectedId) || null;

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !replyText.trim() || sending) return;
    setSending(true);
    setErrorMsg("");
    try {
      const res = await fetch(
        `/api/v1/facebook/conversations/${selectedId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: replyText.trim() }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to send Facebook reply.");
      } else {
        setReplyText("");
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
        await fetchConversations();
      }
    } finally {
      setSending(false);
    }
  };

  const handleAssign = async (assignedTo: string) => {
    if (!selectedId) return;
    await fetch(`/api/v1/facebook/conversations/${selectedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignedTo }),
    });
    await fetchConversations();
  };

  const handleStatusToggle = async (nextStatus: "OPEN" | "CLOSED") => {
    if (!selectedId) return;
    await fetch(`/api/v1/facebook/conversations/${selectedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    await fetchConversations();
  };

  const isLockedToOther =
    Boolean(activeConv?.assigned_to) &&
    activeConv?.assigned_to !== currentUserId &&
    !isSuperAdmin;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0D1B36]">
            Facebook Messenger Inbox ({conversations.length})
          </h2>
          <p className="text-xs text-[#5A6782]">
            Reply directly to Facebook Page Messenger conversations from here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            fetchConversations();
            if (selectedId) fetchMessages(selectedId);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8F2] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] hover:bg-[#F6F8FB] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr] min-h-[540px]">
        {/* Left Pane: Conversations */}
        <div className="rounded-2xl border border-[#E3E8F2] bg-white overflow-hidden flex flex-col max-h-[600px]">
          <div className="border-b border-[#E3E8F2] bg-[#F6F8FB] px-4 py-2.5 text-xs font-bold text-[#0D1B36]">
            Facebook Conversations
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#EEF2F7]">
            {loading ? (
              <div className="p-6 text-center text-xs text-[#5A6782]">
                Loading conversations...
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#5A6782]">
                No Facebook Messenger conversations yet. Connect a Facebook Page
                in Settings &amp; Pixels → Facebook Integration.
              </div>
            ) : (
              conversations.map((c) => {
                const isSelected = c.id === selectedId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(c.id);
                      setErrorMsg("");
                    }}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      isSelected ? "bg-[#0B1F4D]/5" : "hover:bg-[#F6F8FB]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-[#0D1B36]">
                        {c.sender_name || `FB User (${c.sender_psid.slice(-6)})`}
                      </span>
                      <span className="rounded bg-[#1877F2]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#1877F2]">
                        FB
                      </span>
                    </div>
                    {c.page_name && (
                      <p className="mt-0.5 truncate text-[10px] text-[#5A6782]">
                        Page: {c.page_name}
                      </p>
                    )}
                    <p className="mt-1 truncate text-[11px] text-[#5A6782]">
                      {c.last_message || "Messenger conversation"}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-[10px]">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                          c.status === "CLOSED"
                            ? "bg-slate-100 text-slate-600"
                            : c.assigned_to
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {c.status === "CLOSED" ? (
                          <CheckCircle2 className="h-2.5 w-2.5" />
                        ) : c.assigned_to ? (
                          <UserCheck className="h-2.5 w-2.5" />
                        ) : (
                          <Clock className="h-2.5 w-2.5" />
                        )}
                        {c.status === "CLOSED"
                          ? "CLOSED"
                          : c.assigned_name
                          ? `Booked: ${c.assigned_name}`
                          : "UNASSIGNED"}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Thread */}
        <div className="rounded-2xl border border-[#E3E8F2] bg-white overflow-hidden flex flex-col max-h-[600px]">
          {!activeConv ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-xs text-[#5A6782]">
              <MessageSquare className="mb-2 h-8 w-8 text-[#CBD5E1]" />
              Select a Facebook Messenger conversation on the left to view
              messages and reply.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E8F2] bg-[#F6F8FB] px-4 py-3">
                <div>
                  <h3 className="text-sm font-bold text-[#0D1B36]">
                    {activeConv.sender_name || activeConv.sender_psid}
                  </h3>
                  <p className="text-[11px] text-[#5A6782]">
                    Page: {activeConv.page_name || activeConv.page_id} · PSID:{" "}
                    {activeConv.sender_psid}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isSuperAdmin && (
                    <select
                      value={activeConv.assigned_to || ""}
                      onChange={(e) => handleAssign(e.target.value)}
                      className="rounded-lg border border-[#D8E0EE] bg-white px-2.5 py-1.5 text-xs text-[#0D1B36]"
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

                  {activeConv.status === "CLOSED" ? (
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

              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4 space-y-3"
              >
                {messages.map((m) => {
                  const isVisitor = m.sender_type === "visitor";
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        isVisitor ? "items-start" : "items-end"
                      }`}
                    >
                      <span className="mb-0.5 text-[10px] font-semibold text-[#5A6782]">
                        {m.sender_name || (isVisitor ? "Facebook User" : "Advisor")}
                      </span>
                      <div
                        className={`max-w-[78%] rounded-xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-line space-y-2 ${
                          isVisitor
                            ? "border border-[#E3E8F2] bg-white text-[#0D1B36]"
                            : "bg-[#1877F2] text-white"
                        }`}
                      >
                        {m.attachment_url && m.attachment_type === "image" && (
                          <a
                            href={m.attachment_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={m.attachment_url}
                              alt="Facebook attachment"
                              className="max-h-56 w-auto rounded-lg object-cover"
                            />
                          </a>
                        )}
                        {m.attachment_url && m.attachment_type !== "image" && (
                          <a
                            href={m.attachment_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block underline font-semibold"
                          >
                            Open {m.attachment_type || "Attachment"} ↗
                          </a>
                        )}
                        {!(m.attachment_url && (m.message === "📷 Image" || m.message.startsWith("📎 "))) && (
                          <span>{m.message}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-[#E3E8F2] bg-white p-3 space-y-2">
                {errorMsg && (
                  <p className="text-xs font-semibold text-[#C81E3A]">
                    {errorMsg}
                  </p>
                )}
                {activeConv.status === "CLOSED" ? (
                  <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      This conversation is closed. Click{" "}
                      <strong>Reopen Chat</strong> above to reply.
                    </span>
                  </div>
                ) : isLockedToOther ? (
                  <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
                    <Lock className="h-3.5 w-3.5" />
                    <span>
                      Booked with <strong>{activeConv.assigned_name}</strong>.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleReply} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Reply to Facebook Messenger..."
                      className="flex-1 rounded-lg border border-[#D8E0EE] px-3 py-2 text-xs focus:border-[#1877F2] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={sending || !replyText.trim()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1877F2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1465d8] cursor-pointer disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Send</span>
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
