"use client";

import React, { useRef, useState } from "react";
import { Upload, Copy, Trash2, Save, Download, RotateCcw, Move, X, Sparkles, Pencil, Check } from "lucide-react";
import type { AllSiteSettings, DbMediaAsset } from "@/lib/cms";
import { ImagePickerField } from "./MediaPickerModal";
import { useConfirm } from "./ConfirmModal";
import { FacebookIntegrationCard } from "./FacebookIntegrationCard";
import { ImageCropUploadModal, CROP_PRESETS } from "./ImageCropUploadModal";

function parseObjectPosition(pos?: string): { x: number; y: number } {
  const parts = (pos || "center center").trim().split(/\s+/);
  const parseAxis = (token: string | undefined, axis: "x" | "y"): number => {
    if (!token || token === "center") return 50;
    if (axis === "x") {
      if (token === "left") return 0;
      if (token === "right") return 100;
    } else {
      if (token === "top") return 0;
      if (token === "bottom") return 100;
    }
    const num = parseFloat(token);
    return Number.isFinite(num) ? Math.min(100, Math.max(0, Math.round(num))) : 50;
  };
  return {
    x: parseAxis(parts[0], "x"),
    y: parseAxis(parts[1] ?? parts[0], "y"),
  };
}

function BannerPositionModal({
  title,
  imageUrl,
  initialPosition,
  onApply,
  onClose,
}: {
  title: string;
  imageUrl: string;
  initialPosition: string;
  onApply: (nextPos: string) => void;
  onClose: () => void;
}) {
  const parsed = parseObjectPosition(initialPosition);
  const [posX, setPosX] = useState(parsed.x);
  const [posY, setPosY] = useState(parsed.y);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ clientX: 0, clientY: 0, x: parsed.x, y: parsed.y });

  const updateFromDelta = (clientX: number, clientY: number) => {
    const dx = clientX - dragStartRef.current.clientX;
    const dy = clientY - dragStartRef.current.clientY;
    const nextX = Math.min(100, Math.max(0, Math.round(dragStartRef.current.x - dx * 0.35)));
    const nextY = Math.min(100, Math.max(0, Math.round(dragStartRef.current.y - dy * 0.35)));
    setPosX(nextX);
    setPosY(nextY);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F4D]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[#E3E8F2] bg-white p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E3E8F2] pb-3">
          <div>
            <h4 className="text-sm font-extrabold text-[#0B1F4D]">
              Adjust Banner Position — {title}
            </h4>
            <p className="text-[11px] text-slate-500">
              Drag the image inside the frame or use the sliders to position it.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive Banner Preview Frame */}
        <div
          className="relative h-52 sm:h-60 w-full overflow-hidden rounded-xl border-2 border-[#0B1F4D]/25 bg-[#003166] cursor-grab active:cursor-grabbing select-none touch-none"
          onMouseDown={(e) => {
            e.preventDefault();
            setDragging(true);
            dragStartRef.current = {
              clientX: e.clientX,
              clientY: e.clientY,
              x: posX,
              y: posY,
            };
          }}
          onMouseMove={(e) => {
            if (!dragging) return;
            updateFromDelta(e.clientX, e.clientY);
          }}
          onMouseUp={() => setDragging(false)}
          onMouseLeave={() => setDragging(false)}
          onTouchStart={(e) => {
            if (e.touches.length !== 1) return;
            setDragging(true);
            dragStartRef.current = {
              clientX: e.touches[0].clientX,
              clientY: e.touches[0].clientY,
              x: posX,
              y: posY,
            };
          }}
          onTouchMove={(e) => {
            if (!dragging || e.touches.length !== 1) return;
            updateFromDelta(e.touches[0].clientX, e.touches[0].clientY);
          }}
          onTouchEnd={() => setDragging(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={title}
            draggable={false}
            style={{ objectPosition: `${posX}% ${posY}%` }}
            className="h-full w-full object-cover pointer-events-none"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#003166]/75 via-[#004894]/45 to-[#231f20]/30" />
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-center px-6 text-white">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF5C72]">
              Preview Frame
            </span>
            <p className="mt-1 text-lg sm:text-2xl font-extrabold drop-shadow-xs">
              {title}
            </p>
            <span className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-0.5 text-[10px] font-semibold text-white/90">
              <Move className="h-3 w-3" /> Drag to reposition ({posX}% {posY}%)
            </span>
          </div>
        </div>

        {/* Presets & Sliders */}
        <div className="space-y-3 rounded-xl border border-[#E3E8F2] bg-[#F9FBFE] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#0B1F4D]">
              Quick Presets:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Top", x: 50, y: 0 },
                { label: "Upper (22%)", x: 50, y: 22 },
                { label: "Center", x: 50, y: 50 },
                { label: "Lower (75%)", x: 50, y: 75 },
                { label: "Bottom", x: 50, y: 100 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setPosX(preset.x);
                    setPosY(preset.y);
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    posX === preset.x && posY === preset.y
                      ? "bg-[#0B1F4D] text-white"
                      : "border border-[#D8E0EE] bg-white text-[#0B1F4D] hover:bg-slate-50"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
              <span className="w-20 shrink-0">Vertical ({posY}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={posY}
                onChange={(e) => setPosY(Number(e.target.value))}
                className="w-full accent-[#C81E3A] cursor-pointer"
              />
            </label>
            <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
              <span className="w-20 shrink-0">Horizontal ({posX}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={posX}
                onChange={(e) => setPosX(Number(e.target.value))}
                className="w-full accent-[#0B1F4D] cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#D8E0EE] px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(`${posX}% ${posY}%`);
              onClose();
            }}
            className="rounded-lg bg-[#0B1F4D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
          >
            Apply Position
          </button>
        </div>
      </div>
    </div>
  );
}

function HeroBlurModal({
  imageUrl,
  imagePosition,
  initialBlur,
  onApply,
  onClose,
}: {
  imageUrl: string;
  imagePosition: string;
  initialBlur: number;
  onApply: (nextBlur: number) => void;
  onClose: () => void;
}) {
  const [blur, setBlur] = useState(initialBlur);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F4D]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[#E3E8F2] bg-white p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E3E8F2] pb-3">
          <div>
            <h4 className="text-sm font-extrabold text-[#0B1F4D]">
              Live Hero Background Blur
            </h4>
            <p className="text-[11px] text-slate-500">
              Adjust the slider or presets to preview the blur live on your hero banner.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Hero Blur Preview Frame */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden rounded-xl border-2 border-[#0B1F4D]/25 bg-[#003166] select-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="Hero Blur Preview"
            style={{ objectPosition: imagePosition }}
            className="h-full w-full object-cover opacity-85"
          />
          <div
            style={{
              backdropFilter: `blur(${blur}px)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
            }}
            className="absolute inset-0 bg-gradient-to-r from-[#003166]/80 via-[#004894]/55 to-[#231f20]/35"
          />
          <div className="relative flex h-full flex-col justify-center px-6 text-white space-y-2">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/25 bg-[#004894]/40 px-3 py-1 text-[10px] font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D6A]" />
              Riyadh, Saudi Arabia · Company formation &amp; compliance
            </span>
            <p className="text-xl sm:text-2xl font-extrabold leading-tight">
              Start Your Business in{" "}
              <span className="text-[#FF5C72] underline decoration-[#C81E3A] decoration-2 underline-offset-4">
                Saudi Arabia
              </span>
            </p>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-0.5 text-[10px] font-semibold text-white/90">
              <Sparkles className="h-3 w-3" /> Live Blur: {blur}px
            </span>
          </div>
        </div>

        {/* Presets & Live Slider */}
        <div className="space-y-3 rounded-xl border border-[#E3E8F2] bg-[#F9FBFE] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#0B1F4D]">
              Quick Presets:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "0px (Clear)", val: 0 },
                { label: "1.5px (Subtle)", val: 1.5 },
                { label: "3px (Soft)", val: 3 },
                { label: "6px (Medium)", val: 6 },
                { label: "10px (Heavy)", val: 10 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setBlur(preset.val)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    blur === preset.val
                      ? "bg-[#0B1F4D] text-white"
                      : "border border-[#D8E0EE] bg-white text-[#0B1F4D] hover:bg-slate-50"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
            <span className="w-24 shrink-0">Blur ({blur}px)</span>
            <input
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={blur}
              onChange={(e) => setBlur(Number(e.target.value))}
              className="w-full accent-[#C81E3A] cursor-pointer"
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#D8E0EE] px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(blur);
              onClose();
            }}
            className="rounded-lg bg-[#0B1F4D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
          >
            Apply Blur
          </button>
        </div>
      </div>
    </div>
  );
}

const DEFAULT_MEDIA_IDS = new Set(["media-hero", "media-advisory", "media-logo"]);
const DEFAULT_MEDIA_URLS = new Set([
  "/images/hero-riyadh.jpg",
  "/images/advisory-office.jpg",
  "/images/logo.jpg",
]);

function isDefaultMediaAsset(m: { id: string; url: string }): boolean {
  return DEFAULT_MEDIA_IDS.has(m.id) || DEFAULT_MEDIA_URLS.has(m.url);
}

export function MediaManager({
  media,
  onRefresh,
  onNotify,
}: {
  media: DbMediaAsset[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [restoringDefaults, setRestoringDefaults] = useState(false);
  const [defaultWarningName, setDefaultWarningName] = useState<string | null>(null);
  const { askConfirm, confirmModal } = useConfirm();
  const [altText, setAltText] = useState("");
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [savingRename, setSavingRename] = useState(false);

  const startRename = (m: DbMediaAsset) => {
    setRenamingId(m.id);
    setRenameValue(m.filename);
  };

  const handleRenameSave = async (id: string) => {
    const trimmed = renameValue.trim();
    if (!trimmed) {
      onNotify("Image name cannot be empty.");
      return;
    }
    setSavingRename(true);
    try {
      const res = await fetch(`/api/v1/media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to rename image.");
      } else {
        setRenamingId(null);
        onNotify("Image renamed!");
        await onRefresh();
      }
    } finally {
      setSavingRename(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPendingCropFile(file);
  };

  const handleCroppedUpload = async (
    optimizedFile: File,
    finalAltText: string,
    presetId: string
  ) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", optimizedFile);
      fd.append("altText", finalAltText || optimizedFile.name);
      fd.append("folder", presetId || "banners");
      const res = await fetch("/api/v1/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Upload failed");
      } else {
        setAltText("");
        setPendingCropFile(null);
        onNotify("Optimized WebP image uploaded!");
        await onRefresh();
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (m: DbMediaAsset) => {
    if (isDefaultMediaAsset(m)) {
      setDefaultWarningName(m.filename);
      onNotify("Warning: Default image cannot be deleted.");
      return;
    }
    const ok = await askConfirm({
      title: "Remove Media",
      message: "Are you sure you want to remove this media entry?",
      confirmLabel: "Remove",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/media/${m.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      onNotify(data.error || "Failed to delete media.");
      return;
    }
    onNotify("Media deleted.");
    await onRefresh();
  };

  const handleRestoreDefaults = async () => {
    setRestoringDefaults(true);
    try {
      const res = await fetch("/api/v1/media/restore", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to restore default images.");
      } else {
        onNotify(
          data.restored > 0
            ? `Restored ${data.restored} default image${data.restored > 1 ? "s" : ""}.`
            : "All default images are already in the library."
        );
        await onRefresh();
      }
    } finally {
      setRestoringDefaults(false);
    }
  };

  return (
    <div className="space-y-5">
      {confirmModal}
      <div>
        <h2 className="text-xl font-extrabold text-[#0B1F4D]">
          Media, Images &amp; Banners Library
        </h2>
        <p className="text-xs text-slate-500">
          Upload banners or photos and copy their URL into Site Settings, Blog Posts, or Landing Pages.
        </p>
      </div>

      <div className="rounded-2xl border border-dashed border-[#0B1F4D]/30 bg-white p-6 flex flex-col sm:flex-row items-center gap-4">
        <input
          type="text"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder="Optional image description / alt text"
          className="flex-1 w-full rounded-lg border border-[#D8E0EE] px-3.5 py-2.5 text-sm"
        />
        <label className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F4D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer shrink-0">
          <Upload className="h-4 w-4" />
          <span>{uploading ? "Uploading..." : "Upload Image"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading}
          />
        </label>
        <button
          type="button"
          onClick={handleRestoreDefaults}
          disabled={restoringDefaults}
          className="inline-flex items-center gap-2 rounded-lg border border-[#D8E0EE] bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-100 disabled:opacity-60 shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>{restoringDefaults ? "Restoring..." : "Restore Defaults"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {media.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-[#E3E8F2] bg-white overflow-hidden shadow-xs"
          >
            <div className="aspect-video bg-slate-100 relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.url}
                alt={m.alt_text || m.filename}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4 space-y-2">
              {renamingId === m.id ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleRenameSave(m.id);
                      } else if (e.key === "Escape") {
                        setRenamingId(null);
                      }
                    }}
                    autoFocus
                    className="min-w-0 flex-1 rounded-md border border-[#0B1F4D]/35 px-2 py-1 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-[#0B1F4D]"
                  />
                  <button
                    type="button"
                    disabled={savingRename}
                    onClick={() => handleRenameSave(m.id)}
                    title="Save name"
                    className="rounded-md bg-[#0B1F4D] p-1.5 text-white hover:bg-[#071535] cursor-pointer disabled:opacity-50"
                  >
                    <Check className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRenamingId(null)}
                    title="Cancel"
                    className="rounded-md border border-[#E3E8F2] p-1.5 text-slate-500 hover:bg-slate-50 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 flex-1 text-xs font-bold text-[#0B1F4D] truncate">
                    {m.filename}
                  </p>
                  <button
                    type="button"
                    onClick={() => startRename(m)}
                    title="Rename image"
                    className="shrink-0 rounded-md border border-[#E3E8F2] p-1 text-slate-500 hover:bg-slate-50 hover:text-[#0B1F4D] cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </div>
              )}
              <div className="pt-0.5">
                <span className="inline-flex items-center rounded-md border border-[#E3E8F2] bg-[#F6F8FB] px-2 py-0.5 text-[11px] font-semibold text-[#0B1F4D]">
                  {(() => {
                    const preset = CROP_PRESETS.find((p) => p.id === m.folder);
                    if (preset) return `${preset.label} (${preset.width}×${preset.height})`;
                    if (m.filename.toLowerCase().includes("logo")) return "Logo / Square Icon";
                    if (m.filename.toLowerCase().includes("advisory")) return "Advisory Office (4:3)";
                    if (m.filename.toLowerCase().includes("hero")) return "Home Page Banner";
                    return m.folder ? `Category: ${m.folder}` : "Banner / General";
                  })()}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#E3E8F2]">
                <button
                  type="button"
                  onClick={() => {
                    const fullUrl = m.url.startsWith("http")
                      ? m.url
                      : `${window.location.origin}${
                          m.url.startsWith("/") ? "" : "/"
                        }${m.url}`;
                    navigator.clipboard.writeText(fullUrl);
                    onNotify(`Copied URL: ${fullUrl}`);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-[#E3E8F2] px-2.5 py-1 text-xs font-semibold text-[#0B1F4D] cursor-pointer"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy URL</span>
                </button>
                <div className="flex items-center gap-2">
                  {m.size_bytes > 0 && (
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {m.size_bytes >= 1024
                        ? `${Math.round(m.size_bytes / 1024)} KB`
                        : `${m.size_bytes} B`}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(m)}
                    title={
                      isDefaultMediaAsset(m)
                        ? "Default image (cannot be deleted)"
                        : "Delete image"
                    }
                    className="rounded-md border border-rose-200 p-1.5 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {defaultWarningName && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setDefaultWarningName(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-extrabold text-base">
                !
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-[#0B1F4D]">
                  Default Image — Cannot Delete
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-[#0B1F4D]">{defaultWarningName}</span> is a
                  protected default website image and cannot be deleted.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDefaultWarningName(null)}
                className="rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingCropFile && (
        <ImageCropUploadModal
          key={`${pendingCropFile.name}-${pendingCropFile.size}-${pendingCropFile.lastModified}`}
          file={pendingCropFile}
          altText={altText}
          onCancel={() => setPendingCropFile(null)}
          onConfirmUpload={handleCroppedUpload}
        />
      )}
    </div>
  );
}

export function SettingsManager({
  initialSettings,
  media,
  fbMessengerEnabled = false,
  onRefresh,
  onNotify,
}: {
  initialSettings: AllSiteSettings;
  media: DbMediaAsset[];
  fbMessengerEnabled?: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [settings, setSettings] = useState<AllSiteSettings>(initialSettings);
  const [activeTab, setActiveTab] = useState<
    "contact" | "social" | "visuals" | "seo" | "chat" | "facebook"
  >("contact");
  const [positionModal, setPositionModal] = useState<{
    title: string;
    imageUrl: string;
    posKey: keyof AllSiteSettings["appearance"];
    initialPosition: string;
  } | null>(null);
  const [blurModalOpen, setBlurModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const tabs: {
    id: "contact" | "social" | "visuals" | "seo" | "chat" | "facebook";
    label: string;
  }[] = [
    { id: "contact", label: "Contact & Office" },
    { id: "visuals", label: "Banners & Visuals" },
    { id: "social", label: "Social & Footer" },
    { id: "seo", label: "SEO & Pixels" },
    { id: "chat", label: "Live Chat & WhatsApp" },
    ...(fbMessengerEnabled
      ? [{ id: "facebook" as const, label: "Facebook Integration" }]
      : []),
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        window.dispatchEvent(new Event("bs-site-data-refresh"));
        onNotify("Site settings saved!");
        await onRefresh();
      } else {
        onNotify("Failed to save settings.");
      }
    } finally {
      setSaving(false);
    }
  };

  const tabSaveFooter = (
    <div className="flex justify-end border-t border-[#E3E8F2] pt-4">
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#A6162E] cursor-pointer disabled:opacity-50"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? "Saving..." : "Save Changes"}</span>
      </button>
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#0B1F4D]">
          Site Content, Banners, SEO &amp; Marketing Tags
        </h2>
        <p className="text-xs text-slate-500">
          Update contact info, hero banners, GA4, GTM, Meta Pixel, Search Console, and Live Chat without coding.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E3E8F2] bg-white p-2">
        {tabs.map((t) => {
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#0B1F4D] text-white"
                  : "text-[#0D1B36] hover:bg-[#F6F8FB]"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Contact & Office */}
      {activeTab === "contact" && (
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-5">
          <h3 className="text-sm font-bold text-[#0B1F4D] border-b border-[#E3E8F2] pb-2">
            Business Contact &amp; Office Info
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Phone</label>
              <input
                dir="ltr"
                value={settings.contact.phoneDisplay}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, phoneDisplay: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                WhatsApp Display
              </label>
              <input
                dir="ltr"
                value={settings.contact.whatsappDisplay}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      whatsappDisplay: e.target.value,
                      whatsappNumber: e.target.value.replace(/[^0-9]/g, ""),
                    },
                  })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email</label>
              <input
                dir="ltr"
                value={settings.contact.email}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, email: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Address</label>
              <input
                value={settings.contact.address}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact, address: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>
          {tabSaveFooter}
        </div>
      )}

      {/* Tab 2: Social Media & Footer Copyright */}
      {activeTab === "social" && (
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-5">
          <h3 className="text-sm font-bold text-[#0B1F4D] border-b border-[#E3E8F2] pb-2">
            Social Media Links &amp; Footer Copyright
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Facebook URL
              </label>
              <input
                dir="ltr"
                value={settings.contact.socials?.facebook || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      socials: {
                        ...settings.contact.socials,
                        facebook: e.target.value,
                      },
                    },
                  })
                }
                placeholder="https://www.facebook.com/..."
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Instagram URL
              </label>
              <input
                dir="ltr"
                value={settings.contact.socials?.instagram || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      socials: {
                        ...settings.contact.socials,
                        instagram: e.target.value,
                      },
                    },
                  })
                }
                placeholder="https://www.instagram.com/..."
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                TikTok URL
              </label>
              <input
                dir="ltr"
                value={settings.contact.socials?.tiktok || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      socials: {
                        ...settings.contact.socials,
                        tiktok: e.target.value,
                      },
                    },
                  })
                }
                placeholder="https://www.tiktok.com/@..."
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                YouTube URL
              </label>
              <input
                dir="ltr"
                value={settings.contact.socials?.youtube || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: {
                      ...settings.contact,
                      socials: {
                        ...settings.contact.socials,
                        youtube: e.target.value,
                      },
                    },
                  })
                }
                placeholder="https://www.youtube.com/@..."
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Footer Copyright Text
            </label>
            <input
              value={settings.contact.copyrightText || ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: {
                    ...settings.contact,
                    copyrightText: e.target.value,
                  },
                })
              }
              placeholder="© 2026 Business Support and Security. All rights reserved."
              className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
            />
          </div>
          {tabSaveFooter}
        </div>
      )}

      {/* Tab 3: Banners & Images */}
      {activeTab === "visuals" && (
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-[#0B1F4D] border-b border-[#E3E8F2] pb-2 mb-4">
              Core Brand &amp; Homepage Visuals
            </h3>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="space-y-2">
                <ImagePickerField
                  label="Home Page Header Banner"
                  hint="1920 × 900 px"
                  value={settings.appearance.heroImage}
                  media={media}
                  hideTitle
                  onChange={(url) =>
                    setSettings({
                      ...settings,
                      appearance: { ...settings.appearance, heroImage: url },
                    })
                  }
                  onMediaUploaded={onRefresh}
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPositionModal({
                        title: "Home Page Header Banner",
                        imageUrl:
                          settings.appearance.heroImage || "/images/hero-riyadh.jpg",
                        posKey: "heroImagePosition",
                        initialPosition:
                          settings.appearance.heroImagePosition || "center center",
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-2.5 py-2 text-[11px] font-semibold text-[#0B1F4D] hover:bg-slate-100 cursor-pointer truncate"
                  >
                    <Move className="h-3.5 w-3.5 shrink-0 text-[#C81E3A]" />
                    <span className="truncate">
                      Position ({settings.appearance.heroImagePosition || "center"})
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBlurModalOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-2.5 py-2 text-[11px] font-semibold text-[#0B1F4D] hover:bg-slate-100 cursor-pointer truncate"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0B1F4D]" />
                    <span className="truncate">
                      Blur ({settings.appearance.heroBlur ?? 1.5}px)
                    </span>
                  </button>
                </div>
              </div>
              <ImagePickerField
                label="Advisory Office Image"
                hint="1200 × 900 px"
                value={settings.appearance.advisoryImage}
                media={media}
                hideTitle
                onChange={(url) =>
                  setSettings({
                    ...settings,
                    appearance: { ...settings.appearance, advisoryImage: url },
                  })
                }
                onMediaUploaded={onRefresh}
              />
              <ImagePickerField
                label="Logo Image"
                hint="512 × 512 px (PNG)"
                value={settings.appearance.logoUrl}
                media={media}
                hideTitle
                onChange={(url) =>
                  setSettings({
                    ...settings,
                    appearance: { ...settings.appearance, logoUrl: url },
                  })
                }
                onMediaUploaded={onRefresh}
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0B1F4D] border-b border-[#E3E8F2] pb-2 mb-4">
              Page Header Banners (Menu Pages)
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  label: "Services Page Banner",
                  key: "servicesBanner" as const,
                  posKey: "servicesBannerPosition" as const,
                  fallbackImg: "/images/hero-services.jpg",
                  fallbackPos: "center 25%",
                },
                {
                  label: "Process Page Banner",
                  key: "processBanner" as const,
                  posKey: "processBannerPosition" as const,
                  fallbackImg: "/images/hero-process.jpg",
                  fallbackPos: "center center",
                },
                {
                  label: "About Us Page Banner",
                  key: "aboutBanner" as const,
                  posKey: "aboutBannerPosition" as const,
                  fallbackImg: "/images/hero-about.jpg",
                  fallbackPos: "center 22%",
                },
                {
                  label: "Insights / Blog Page Banner",
                  key: "blogBanner" as const,
                  posKey: "blogBannerPosition" as const,
                  fallbackImg: "/images/hero-blog.jpg",
                  fallbackPos: "center center",
                },
                {
                  label: "Contact Page Banner",
                  key: "contactBanner" as const,
                  posKey: "contactBannerPosition" as const,
                  fallbackImg: "/images/hero-contact.jpg",
                  fallbackPos: "center 25%",
                },
                {
                  label: "Free Consultation Page Banner",
                  key: "bookBanner" as const,
                  posKey: "bookBannerPosition" as const,
                  fallbackImg: "/images/hero-book.jpg",
                  fallbackPos: "center 25%",
                },
                {
                  label: "Success Story Page Banner",
                  key: "successStoryBanner" as const,
                  posKey: "successStoryBannerPosition" as const,
                  fallbackImg: "/images/hero-about.jpg",
                  fallbackPos: "center 22%",
                },
                {
                  label: "Our Team Page Banner",
                  key: "ourTeamBanner" as const,
                  posKey: "ourTeamBannerPosition" as const,
                  fallbackImg: "/images/hero-about.jpg",
                  fallbackPos: "center 22%",
                },
              ].map((item) => (
                <div key={item.key} className="space-y-2">
                  <ImagePickerField
                    label={item.label}
                    hint="1920 × 520 px"
                    value={settings.appearance[item.key] || item.fallbackImg}
                    media={media}
                    hideTitle
                    onChange={(url) =>
                      setSettings({
                        ...settings,
                        appearance: { ...settings.appearance, [item.key]: url },
                      })
                    }
                    onMediaUploaded={onRefresh}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPositionModal({
                        title: item.label,
                        imageUrl:
                          settings.appearance[item.key] || item.fallbackImg,
                        posKey: item.posKey,
                        initialPosition:
                          settings.appearance[item.posKey] || item.fallbackPos,
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3 py-1.5 text-[11px] font-semibold text-[#0B1F4D] hover:bg-slate-100 cursor-pointer"
                  >
                    <Move className="h-3.5 w-3.5 text-[#C81E3A]" />
                    <span>
                      Set Frame Position (
                      {settings.appearance[item.posKey] || item.fallbackPos})
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
          {tabSaveFooter}
        </div>
      )}

      {positionModal && (
        <BannerPositionModal
          key={`${positionModal.posKey}-${positionModal.imageUrl}`}
          title={positionModal.title}
          imageUrl={positionModal.imageUrl}
          initialPosition={positionModal.initialPosition}
          onApply={(nextPos) =>
            setSettings({
              ...settings,
              appearance: {
                ...settings.appearance,
                [positionModal.posKey]: nextPos,
              },
            })
          }
          onClose={() => setPositionModal(null)}
        />
      )}

      {blurModalOpen && (
        <HeroBlurModal
          key={`hero-blur-${settings.appearance.heroImage}`}
          imageUrl={settings.appearance.heroImage || "/images/hero-riyadh.jpg"}
          imagePosition={
            settings.appearance.heroImagePosition || "center center"
          }
          initialBlur={settings.appearance.heroBlur ?? 1.5}
          onApply={(nextBlur) =>
            setSettings({
              ...settings,
              appearance: {
                ...settings.appearance,
                heroBlur: nextBlur,
              },
            })
          }
          onClose={() => setBlurModalOpen(false)}
        />
      )}

      {/* Tab 3: SEO & Digital Marketing Pixels */}
      {activeTab === "seo" && (
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-5">
          <h3 className="text-sm font-bold text-[#0B1F4D] border-b border-[#E3E8F2] pb-2">
            SEO, Google Analytics 4, GTM, Meta Pixel &amp; Conversion Tracking
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Google Analytics 4 (G-XXXXXXXXXX)
              </label>
              <input
                dir="ltr"
                value={settings.marketing.ga4Id}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    marketing: { ...settings.marketing, ga4Id: e.target.value },
                  })
                }
                placeholder="G-XXXXXXXXXX"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Google Tag Manager (GTM-XXXXXXX)
              </label>
              <input
                dir="ltr"
                value={settings.marketing.gtmId}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    marketing: { ...settings.marketing, gtmId: e.target.value },
                  })
                }
                placeholder="GTM-XXXXXXX"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Meta Pixel ID
              </label>
              <input
                dir="ltr"
                value={settings.marketing.metaPixelId}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    marketing: {
                      ...settings.marketing,
                      metaPixelId: e.target.value,
                    },
                  })
                }
                placeholder="123456789012345"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Google Ads ID (AW-XXXXXXXXX)
              </label>
              <input
                dir="ltr"
                value={settings.marketing.googleAdsId}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    marketing: {
                      ...settings.marketing,
                      googleAdsId: e.target.value,
                    },
                  })
                }
                placeholder="AW-XXXXXXXXX"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Google Ads Conversion Label
              </label>
              <input
                dir="ltr"
                value={settings.marketing.googleAdsConversionLabel}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    marketing: {
                      ...settings.marketing,
                      googleAdsConversionLabel: e.target.value,
                    },
                  })
                }
                placeholder="AbCdEfGhIjKlMn"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Google Search Console Verification Token
              </label>
              <input
                dir="ltr"
                value={settings.marketing.searchConsoleVerification}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    marketing: {
                      ...settings.marketing,
                      searchConsoleVerification: e.target.value,
                    },
                  })
                }
                placeholder="google-site-verification content"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>
          {tabSaveFooter}
        </div>
      )}

      {/* Tab 4: Live Chat & WhatsApp Settings */}
      {activeTab === "chat" && (
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-5">
          <h3 className="text-sm font-bold text-[#0B1F4D] border-b border-[#E3E8F2] pb-2">
            Live Chat &amp; Floating WhatsApp Configuration
          </h3>
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={settings.liveChat.enabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    liveChat: { ...settings.liveChat, enabled: e.target.checked },
                  })
                }
              />
              <span>Enable Live Chat</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={settings.liveChat.whatsappEnabled ?? true}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    liveChat: {
                      ...settings.liveChat,
                      whatsappEnabled: e.target.checked,
                    },
                  })
                }
              />
              <span>Enable Floating WhatsApp</span>
            </label>

            <select
              value={settings.liveChat.provider}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  liveChat: {
                    ...settings.liveChat,
                    provider: e.target.value as "builtin" | "tawk" | "crisp",
                  },
                })
              }
              className="rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
            >
              <option value="builtin">Built-in Smart Assistant</option>
              <option value="tawk">Tawk.to Live Chat</option>
              <option value="crisp">Crisp Live Chat</option>
            </select>
          </div>

          {settings.liveChat.provider === "tawk" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                placeholder="Tawk Property ID"
                value={settings.liveChat.tawkPropertyId}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    liveChat: {
                      ...settings.liveChat,
                      tawkPropertyId: e.target.value,
                    },
                  })
                }
                className="rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
              <input
                placeholder="Tawk Widget ID"
                value={settings.liveChat.tawkWidgetId}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    liveChat: {
                      ...settings.liveChat,
                      tawkWidgetId: e.target.value,
                    },
                  })
                }
                className="rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          )}

          {settings.liveChat.provider === "crisp" && (
            <input
              placeholder="Crisp Website ID"
              value={settings.liveChat.crispWebsiteId}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  liveChat: {
                    ...settings.liveChat,
                    crispWebsiteId: e.target.value,
                  },
                })
              }
              className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
            />
          )}
          {tabSaveFooter}
        </div>
      )}

      {/* Tab 6: Facebook Messenger Integration (.env controlled) */}
      {activeTab === "facebook" && fbMessengerEnabled && (
        <FacebookIntegrationCard onNotify={onNotify} />
      )}
    </form>
  );
}

export function BackupManager({
  dbMode,
  onRefresh,
  onNotify,
}: {
  dbMode: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [restoring, setRestoring] = useState(false);

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoring(true);
    try {
      const text = await file.text();
      const res = await fetch("/api/v1/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: text,
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Restore failed");
      } else {
        onNotify(`Restored ${data.restoredRecords} records successfully!`);
        await onRefresh();
      }
    } catch {
      onNotify("Invalid JSON backup file.");
    } finally {
      setRestoring(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0B1F4D]">
          Database Backup, Restore &amp; Portability
        </h2>
        <p className="text-xs text-slate-500">
          Active Engine: <strong className="text-[#0B1F4D]">{dbMode}</strong> · Full portable PostgreSQL schema (`db/schema.sql`).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#0B1F4D]">
            Download Full Database Backup (JSON)
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Exports all Services, Pages, Blog Posts, FAQs, Testimonials, Leads, Appointments, Site Settings, and Media metadata in one portable backup file.
          </p>
          <a
            href="/api/v1/backup"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F4D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#071535]"
          >
            <Download className="h-4 w-4" />
            <span>Download Backup Now</span>
          </a>
        </div>

        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#0B1F4D]">
            Restore from Backup File
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Upload a previously exported `bs-security-backup-*.json` file to restore or migrate CMS content across environments.
          </p>
          <label className="inline-flex items-center gap-2 rounded-lg border border-[#0B1F4D] px-5 py-2.5 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer">
            <RotateCcw className="h-4 w-4" />
            <span>{restoring ? "Restoring..." : "Upload & Restore JSON"}</span>
            <input
              type="file"
              accept="application/json"
              onChange={handleRestore}
              className="hidden"
              disabled={restoring}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
