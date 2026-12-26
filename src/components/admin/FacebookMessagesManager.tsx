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
  Paperclip,
  Mic,
  Square,
  Play,
  Pause,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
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

const WAVE_BARS = [4, 8, 13, 18, 11, 20, 15, 22, 16, 12, 19, 10, 14, 7];

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function VoiceMessagePlayer({
  src,
  isAgent,
}: {
  src: string;
  isAgent: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      void audio.play();
    }
  };

  const progressRatio = duration > 0 ? currentTime / duration : 0;

  return (
    <div
      className={`flex items-center gap-2.5 rounded-full px-3 py-1.5 min-w-[205px] ${
        isAgent
          ? "bg-[#1877F2] text-white"
          : "bg-[#F1F5F9] text-[#0D1B36]"
      }`}
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
      />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause voice message" : "Play voice message"}
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-105 ${
          isAgent
            ? "bg-white text-[#1877F2]"
            : "bg-[#1877F2] text-white"
        }`}
      >
        {playing ? (
          <Pause className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
        )}
      </button>

      <div className="flex flex-1 items-center gap-[2.5px] h-6">
        {WAVE_BARS.map((h, idx) => {
          const active = idx / WAVE_BARS.length <= progressRatio;
          return (
            <span
              key={idx}
              style={{ height: `${h}px` }}
              className={`w-[3px] rounded-full transition-colors ${
                isAgent
                  ? active
                    ? "bg-white"
                    : "bg-white/45"
                  : active
                  ? "bg-[#1877F2]"
                  : "bg-[#1877F2]/35"
              }`}
            />
          );
        })}
      </div>

      <span className="text-[11px] font-bold tabular-nums shrink-0">
        {playing
          ? formatDuration(currentTime)
          : formatDuration(duration)}
      </span>
    </div>
  );
}

function ImagePreviewModal({
  src,
  onClose,
}: {
  src: string | null;
  onClose: () => void;
}) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const pinchRef = useRef<{ initialDist: number; initialScale: number } | null>(
    null
  );

  const clampScale = (next: number) =>
    Math.min(5, Math.max(0.5, Number(next.toFixed(2))));

  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    if (!src) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [src, onClose]);

  if (!src) return null;

  const updateScale = (next: number) => {
    const clamped = clampScale(next);
    setScale(clamped);
    if (clamped <= 1) {
      setOffset({ x: 0, y: 0 });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/85 backdrop-blur-xs"
      onClick={onClose}
    >
      {/* Top toolbar */}
      <div
        className="flex items-center justify-between px-4 py-3 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-2 py-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => updateScale(scale - 0.25)}
            title="Zoom out"
            className="rounded p-1.5 hover:bg-white/15 cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[48px] text-center text-xs font-semibold tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => updateScale(scale + 0.25)}
            title="Zoom in"
            className="rounded p-1.5 hover:bg-white/15 cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={resetZoom}
            title="Reset zoom"
            className="rounded p-1.5 hover:bg-white/15 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Close preview"
          className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Zoomable / Pannable canvas */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden p-4 touch-none select-none"
        onClick={onClose}
        onWheel={(e) => {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.2 : -0.2;
          updateScale(scale + delta);
        }}
        onMouseDown={(e) => {
          if (scale <= 1) return;
          e.preventDefault();
          setDragging(true);
          dragStartRef.current = {
            x: e.clientX - offset.x,
            y: e.clientY - offset.y,
          };
        }}
        onMouseMove={(e) => {
          if (!dragging || scale <= 1) return;
          setOffset({
            x: e.clientX - dragStartRef.current.x,
            y: e.clientY - dragStartRef.current.y,
          });
        }}
        onMouseUp={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
        onTouchStart={(e) => {
          if (e.touches.length === 2) {
            const [t1, t2] = [e.touches[0], e.touches[1]];
            const dist = Math.hypot(
              t1.clientX - t2.clientX,
              t1.clientY - t2.clientY
            );
            pinchRef.current = { initialDist: dist, initialScale: scale };
            setDragging(false);
          } else if (e.touches.length === 1 && scale > 1) {
            setDragging(true);
            dragStartRef.current = {
              x: e.touches[0].clientX - offset.x,
              y: e.touches[0].clientY - offset.y,
            };
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 2 && pinchRef.current) {
            const [t1, t2] = [e.touches[0], e.touches[1]];
            const dist = Math.hypot(
              t1.clientX - t2.clientX,
              t1.clientY - t2.clientY
            );
            const ratio = dist / (pinchRef.current.initialDist || 1);
            updateScale(pinchRef.current.initialScale * ratio);
          } else if (e.touches.length === 1 && dragging && scale > 1) {
            setOffset({
              x: e.touches[0].clientX - dragStartRef.current.x,
              y: e.touches[0].clientY - dragStartRef.current.y,
            });
          }
        }}
        onTouchEnd={() => {
          pinchRef.current = null;
          setDragging(false);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt="Preview"
          draggable={false}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => {
            e.stopPropagation();
            if (scale > 1) resetZoom();
            else updateScale(2);
          }}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: dragging ? "none" : "transform 0.12s ease-out",
          }}
          className={`max-h-[85vh] max-w-[92vw] rounded-lg object-contain shadow-2xl ${
            scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
          }`}
        />
      </div>
    </div>
  );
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
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [previewImageSrc, setPreviewImageSrc] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const shouldScrollToBottomRef = useRef(true);
  const prevSelectedIdRef = useRef<string>("");
  const prevLastMsgIdRef = useRef<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cancelRecordRef = useRef(false);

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
    const el = scrollRef.current;
    if (!el) return;
    const lastMsgId = messages[messages.length - 1]?.id || "";
    const convChanged = prevSelectedIdRef.current !== selectedId;
    const hasNewMessage =
      lastMsgId !== "" && lastMsgId !== prevLastMsgIdRef.current;

    if (convChanged) {
      prevSelectedIdRef.current = selectedId;
      prevLastMsgIdRef.current = lastMsgId;
      shouldScrollToBottomRef.current = true;
      el.scrollTop = el.scrollHeight;
      return;
    }

    if (hasNewMessage) {
      prevLastMsgIdRef.current = lastMsgId;
      if (shouldScrollToBottomRef.current) {
        el.scrollTop = el.scrollHeight;
      }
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
        shouldScrollToBottomRef.current = true;
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
        await fetchConversations();
      }
    } finally {
      setSending(false);
    }
  };

  const uploadAttachmentFile = async (file: File) => {
    if (!selectedId || sending) return;
    setSending(true);
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(
        `/api/v1/facebook/conversations/${selectedId}/attachment`,
        { method: "POST", body: fd }
      );
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to send attachment.");
      } else {
        shouldScrollToBottomRef.current = true;
        if (Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
        await fetchConversations();
      }
    } finally {
      setSending(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await uploadAttachmentFile(file);
  };

  const stopRecordingTimer = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
  };

  const startVoiceRecording = async () => {
    if (recording || sending) return;
    setErrorMsg("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg("Microphone recording requires HTTPS or a supported browser.");
      return;
    }

    try {
      if (navigator.permissions?.query) {
        try {
          const permStatus = await navigator.permissions.query({
            name: "microphone" as PermissionName,
          });
          if (permStatus.state === "denied") {
            setErrorMsg(
              "Microphone access denied. Click the lock/site-settings icon in your browser address bar to allow Microphone access."
            );
            return;
          }
        } catch {
          // Some browsers do not support querying microphone permission; proceed to getUserMedia
        }
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/ogg";
      const recorder = new MediaRecorder(stream, { mimeType });
      recordChunksRef.current = [];
      cancelRecordRef.current = false;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        stopRecordingTimer();
        setRecording(false);
        setRecordSeconds(0);
        if (cancelRecordRef.current) return;
        const blob = new Blob(recordChunksRef.current, { type: mimeType });
        if (blob.size === 0) return;
        const ext = mimeType.includes("ogg") ? "ogg" : "webm";
        const voiceFile = new File([blob], `voice-${Date.now()}.${ext}`, {
          type: mimeType,
        });
        await uploadAttachmentFile(voiceFile);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      const errName =
        err instanceof DOMException
          ? err.name
          : (err as { name?: string } | null)?.name || "";
      if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
        setErrorMsg(
          "Microphone permission was denied. Please allow microphone access to record voice messages."
        );
      } else if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
        setErrorMsg("No microphone device found.");
      } else {
        setErrorMsg("Microphone access denied or unavailable in browser.");
      }
    }
  };

  const finishVoiceRecording = (cancel: boolean) => {
    cancelRecordRef.current = cancel;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    } else {
      stopRecordingTimer();
      setRecording(false);
      setRecordSeconds(0);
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
                onScroll={() => {
                  const el = scrollRef.current;
                  if (!el) return;
                  const distanceFromBottom =
                    el.scrollHeight - el.scrollTop - el.clientHeight;
                  shouldScrollToBottomRef.current = distanceFromBottom < 80;
                }}
                className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4 space-y-3"
              >
                {messages.map((m) => {
                  const isVisitor = m.sender_type === "visitor";
                  const attachmentSrc = m.attachment_url?.startsWith("/uploads/fb/")
                    ? m.attachment_url.replace("/uploads/fb/", "/api/v1/facebook/media/")
                    : m.attachment_url;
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
                        {attachmentSrc && m.attachment_type === "image" && (
                          <button
                            type="button"
                            onClick={() => setPreviewImageSrc(attachmentSrc)}
                            className="block cursor-zoom-in text-left"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={attachmentSrc}
                              alt="Facebook attachment"
                              className="max-h-56 w-auto rounded-lg object-cover transition hover:opacity-95"
                            />
                          </button>
                        )}
                        {attachmentSrc && m.attachment_type === "audio" && (
                          <VoiceMessagePlayer
                            src={attachmentSrc}
                            isAgent={!isVisitor}
                          />
                        )}
                        {attachmentSrc && m.attachment_type === "video" && (
                          <video
                            src={attachmentSrc}
                            controls
                            className="max-h-56 rounded-lg"
                          />
                        )}
                        {attachmentSrc &&
                          m.attachment_type !== "image" &&
                          m.attachment_type !== "audio" &&
                          m.attachment_type !== "video" && (
                            <a
                              href={attachmentSrc}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block underline font-semibold"
                            >
                              {m.message || "Download Attachment"} ↗
                            </a>
                          )}
                        {!(
                          m.attachment_url &&
                          (m.message === "📷 Image" ||
                            m.message === "🎤 Voice message" ||
                            m.message.startsWith("📎 "))
                        ) && <span>{m.message}</span>}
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
                ) : recording ? (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#C81E3A]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#C81E3A] animate-pulse" />
                      <span>Recording voice... {formatDuration(recordSeconds)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => finishVoiceRecording(true)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E3E8F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => finishVoiceRecording(false)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1877F2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1465d8] cursor-pointer"
                      >
                        <Square className="h-3 w-3 fill-white" />
                        <span>Send Voice</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleReply} className="flex items-center gap-1.5 sm:gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,audio/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => fileInputRef.current?.click()}
                      title="Attach image, audio, video, or document"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D8E0EE] bg-white text-[#0B1F4D] hover:bg-[#F6F8FB] cursor-pointer disabled:opacity-50"
                    >
                      <Paperclip className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={sending}
                      onClick={startVoiceRecording}
                      title="Record voice message"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D8E0EE] bg-white text-[#1877F2] hover:bg-[#1877F2]/10 cursor-pointer disabled:opacity-50"
                    >
                      <Mic className="h-4 w-4" />
                    </button>
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Reply to Facebook Messenger..."
                      className="min-w-0 flex-1 rounded-lg border border-[#D8E0EE] px-2.5 sm:px-3 py-2 text-xs focus:border-[#1877F2] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={sending || !replyText.trim()}
                      aria-label="Send message"
                      className="inline-flex h-8 sm:h-auto shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#1877F2] px-2.5 sm:px-4 py-2 text-xs font-semibold text-white hover:bg-[#1465d8] cursor-pointer disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Send</span>
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {previewImageSrc && (
        <ImagePreviewModal
          key={previewImageSrc}
          src={previewImageSrc}
          onClose={() => setPreviewImageSrc(null)}
        />
      )}
    </div>
  );
}
