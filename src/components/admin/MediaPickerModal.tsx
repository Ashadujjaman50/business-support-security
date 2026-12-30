"use client";

import React, { useState } from "react";
import { ImageIcon, Upload, X, Check } from "lucide-react";
import type { DbMediaAsset } from "@/lib/cms";
import { ImageCropUploadModal, CROP_PRESETS } from "./ImageCropUploadModal";

interface MediaPickerModalProps {
  open: boolean;
  media: DbMediaAsset[];
  selectedUrl?: string;
  onSelect: (url: string) => void;
  onClose: () => void;
  onMediaUploaded?: () => Promise<void>;
}

export function MediaPickerModal({
  open,
  media,
  selectedUrl,
  onSelect,
  onClose,
  onMediaUploaded,
}: MediaPickerModalProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<Record<string, { w: number; h: number }>>({});

  if (!open) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadError("");
    setPendingCropFile(file);
  };

  const handleCroppedUpload = async (
    optimizedFile: File,
    finalAltText: string,
    presetId: string
  ) => {
    setUploading(true);
    setUploadError("");
    try {
      const fd = new FormData();
      fd.append("file", optimizedFile);
      fd.append("altText", finalAltText || optimizedFile.name);
      fd.append("folder", presetId || "banners");
      const res = await fetch("/api/v1/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Upload failed");
      } else {
        setPendingCropFile(null);
        if (onMediaUploaded) await onMediaUploaded();
        if (data.asset?.url) {
          onSelect(data.asset.url);
          onClose();
        }
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071535]/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E3E8F2] bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#E3E8F2] px-6 py-4">
          <div>
            <h3 className="text-base font-extrabold text-[#0B1F4D]">
              Media Library — Select an Image
            </h3>
            <p className="text-xs text-slate-500">
              Click any image below to use it, or upload a new one.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Uploading..." : "Upload New"}</span>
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
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="mx-6 mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
            {uploadError}
          </div>
        )}

        {/* Media Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {media.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No media uploaded yet. Click &ldquo;Upload New&rdquo; above to add an image.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {media.map((m) => {
                const isSelected = selectedUrl === m.url;
                const preset = CROP_PRESETS.find((p) => p.id === m.folder);
                const dim = dimensions[m.id];
                const resolutionText = dim
                  ? `${dim.w}×${dim.h}`
                  : preset
                    ? `${preset.width}×${preset.height}`
                    : "";
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onSelect(m.url);
                      onClose();
                    }}
                    className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#C81E3A] ring-2 ring-[#C81E3A]/30"
                        : "border-[#E3E8F2] hover:border-[#0B1F4D]"
                    }`}
                  >
                    <div className="aspect-video w-full bg-slate-100 relative overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.url}
                        alt={m.alt_text || m.filename}
                        onLoad={(e) => {
                          const img = e.currentTarget;
                          if (img.naturalWidth && img.naturalHeight) {
                            setDimensions((prev) =>
                              prev[m.id]
                                ? prev
                                : { ...prev, [m.id]: { w: img.naturalWidth, h: img.naturalHeight } }
                            );
                          }
                        }}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                      {isSelected && (
                        <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#C81E3A] text-white shadow">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5 bg-white">
                      <p className="truncate text-xs font-bold text-[#0B1F4D]">
                        {m.filename}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-[10.5px] text-slate-400">
                          {preset ? preset.label : m.folder}
                        </p>
                        {resolutionText && (
                          <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-[#0B1F4D]">
                            {resolutionText}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {pendingCropFile && (
        <ImageCropUploadModal
          key={`${pendingCropFile.name}-${pendingCropFile.size}-${pendingCropFile.lastModified}`}
          file={pendingCropFile}
          onCancel={() => setPendingCropFile(null)}
          onConfirmUpload={handleCroppedUpload}
        />
      )}
    </div>
  );
}

interface ImagePickerFieldProps {
  label: string;
  value: string;
  media: DbMediaAsset[];
  onChange: (url: string) => void;
  onMediaUploaded?: () => Promise<void>;
  hideTitle?: boolean;
  hint?: string;
}

export function ImagePickerField({
  label,
  value,
  media,
  onChange,
  onMediaUploaded,
  hideTitle = false,
  hint,
}: ImagePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const matched = media.find((m) => m.url === value);
  const displayTitle = value
    ? matched?.alt_text || matched?.filename || value.split("/").pop() || "Selected image"
    : "No image selected";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#0D1B36]">
          {label}
        </label>
        {hint && (
          <span className="text-[10.5px] font-semibold text-slate-400">
            {hint}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#D8E0EE] bg-[#F9FBFE] p-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E3E8F2] bg-white flex items-center justify-center">
            {value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt={displayTitle}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-5 w-5 text-slate-300" />
            )}
          </div>

          {!hideTitle && (
            <p className="min-w-0 flex-1 truncate text-xs font-semibold text-[#0B1F4D]">
              {displayTitle}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              title="Clear selected image"
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#071535] transition-colors cursor-pointer"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Browse</span>
          </button>
        </div>
      </div>

      <MediaPickerModal
        open={open}
        media={media}
        selectedUrl={value}
        onSelect={onChange}
        onClose={() => setOpen(false)}
        onMediaUploaded={onMediaUploaded}
      />
    </div>
  );
}
