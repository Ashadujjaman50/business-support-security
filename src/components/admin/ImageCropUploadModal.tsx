"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Crop, Move, Sparkles, Upload, X, ZoomIn } from "lucide-react";

export interface CropPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  note: string;
}

export const CROP_PRESETS: CropPreset[] = [
  {
    id: "home-banner",
    label: "Home Page Banner",
    width: 1920,
    height: 900,
    note: "1920 × 900 px",
  },
  {
    id: "menu-banner",
    label: "Menu Page Banner",
    width: 1920,
    height: 520,
    note: "1920 × 520 px (Services, Process, About, Blog, Contact, Book)",
  },
  {
    id: "advisory",
    label: "Advisory Office (4:3)",
    width: 1200,
    height: 900,
    note: "1200 × 900 px",
  },
  {
    id: "blog-cover",
    label: "Blog & News Cover (16:9)",
    width: 1200,
    height: 675,
    note: "1200 × 675 px",
  },
  {
    id: "logo-square",
    label: "Logo / Square Icon",
    width: 512,
    height: 512,
    note: "512 × 512 px",
  },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageCropUploadModal({
  file,
  altText,
  onCancel,
  onConfirmUpload,
}: {
  file: File | null;
  altText?: string;
  onCancel: () => void;
  onConfirmUpload: (
    optimizedFile: File,
    finalAltText: string,
    presetId: string
  ) => Promise<void>;
}) {
  const [imageUrl, setImageUrl] = useState<string>("");
  const [natSize, setNatSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [presetId, setPresetId] = useState<string>("home-banner");
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [quality, setQuality] = useState<number>(82);
  const [customAlt, setCustomAlt] = useState<string>(
    () => altText || file?.name.replace(/\.[^.]+$/, "") || ""
  );
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [estimatedSize, setEstimatedSize] = useState<number | null>(null);
  const [stageW, setStageW] = useState<number>(620);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef({ clientX: 0, clientY: 0, panX: 0, panY: 0 });

  const activePreset =
    CROP_PRESETS.find((p) => p.id === presetId) || CROP_PRESETS[0];

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (!cancelled && typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    return () => {
      cancelled = true;
    };
  }, [file]);

  useEffect(() => {
    const measure = () => {
      if (!stageRef.current) return;
      const w = stageRef.current.clientWidth - 24;
      if (w > 120) {
        setStageW(Math.min(620, w));
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const frameSize = useMemo(() => {
    const stageMaxH = 264;
    const targetRatio = activePreset.width / activePreset.height;
    let boxW = stageW;
    let boxH = boxW / targetRatio;
    if (boxH > stageMaxH) {
      boxH = stageMaxH;
      boxW = boxH * targetRatio;
    }
    return { w: Math.round(boxW), h: Math.round(boxH) };
  }, [activePreset.width, activePreset.height, stageW]);

  const getGeometry = useCallback(() => {
    const { w: fw, h: fh } = frameSize;
    const { w: nw, h: nh } = natSize;
    if (!nw || !nh || !fw || !fh) {
      return { dispW: fw, dispH: fh, scale: 1, maxPanX: 0, maxPanY: 0 };
    }
    const baseScale = Math.max(fw / nw, fh / nh);
    const scale = baseScale * zoom;
    const dispW = nw * scale;
    const dispH = nh * scale;
    const maxPanX = Math.max(0, (dispW - fw) / 2);
    const maxPanY = Math.max(0, (dispH - fh) / 2);
    return { dispW, dispH, scale, maxPanX, maxPanY };
  }, [frameSize, natSize, zoom]);

  const clampPan = useCallback(
    (nx: number, ny: number) => {
      const { maxPanX, maxPanY } = getGeometry();
      return {
        x: Math.min(maxPanX, Math.max(-maxPanX, nx)),
        y: Math.min(maxPanY, Math.max(-maxPanY, ny)),
      };
    },
    [getGeometry]
  );

  const renderWebpBlob = useCallback(async (): Promise<Blob | null> => {
    const img = imgRef.current;
    if (!img || !natSize.w || !natSize.h) return null;
    const { w: fw, h: fh } = frameSize;
    const { dispW, dispH, scale } = getGeometry();
    const clamped = clampPan(pan.x, pan.y);

    const imgLeft = fw / 2 + clamped.x - dispW / 2;
    const imgTop = fh / 2 + clamped.y - dispH / 2;
    const sx = Math.max(0, -imgLeft / scale);
    const sy = Math.max(0, -imgTop / scale);
    const sw = Math.min(natSize.w - sx, fw / scale);
    const sh = Math.min(natSize.h - sy, fh / scale);

    const canvas = document.createElement("canvas");
    canvas.width = activePreset.width;
    canvas.height = activePreset.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      img,
      sx,
      sy,
      sw,
      sh,
      0,
      0,
      activePreset.width,
      activePreset.height
    );

    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), "image/webp", quality / 100)
    );
  }, [activePreset, clampPan, frameSize, getGeometry, natSize, pan, quality]);

  useEffect(() => {
    if (!natSize.w || !imageUrl) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const blob = await renderWebpBlob();
      if (!cancelled && blob) {
        setEstimatedSize(blob.size);
      }
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [natSize, imageUrl, renderWebpBlob]);

  if (!file) return null;

  const { dispW, dispH } = getGeometry();
  const clampedPan = clampPan(pan.x, pan.y);

  const handleUpload = async () => {
    setUploading(true);
    try {
      const blob = await renderWebpBlob();
      if (!blob) return;
      const baseName =
        (customAlt || file.name).replace(/\.[^.]+$/, "").trim() || "image";
      const webpFile = new File([blob], `${baseName}.webp`, {
        type: "image/webp",
      });
      await onConfirmUpload(
        webpFile,
        customAlt.trim() || `${baseName}.webp`,
        activePreset.id
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F4D]/65 p-4 backdrop-blur-xs overflow-y-auto"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-[#E3E8F2] bg-white p-5 sm:p-6 shadow-2xl space-y-4 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E3E8F2] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#C81E3A]">
              <Crop className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#0B1F4D]">
                Crop &amp; Optimize Image (WebP)
              </h3>
              <p className="text-[11px] text-slate-500">
                Select target website frame, drag to adjust position, and save as optimized WebP.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Frame Presets */}
        <div className="space-y-1.5">
          <span className="block text-[11px] font-bold text-[#0B1F4D]">
            Select Website Frame:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CROP_PRESETS.map((preset) => {
              const active = preset.id === presetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setPresetId(preset.id);
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0B1F4D] text-white shadow-xs"
                      : "border border-[#D8E0EE] bg-[#F9FBFE] text-[#0B1F4D] hover:bg-slate-100"
                  }`}
                >
                  {preset.label} ({preset.width}×{preset.height})
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500">{activePreset.note}</p>
        </div>

        {/* Interactive Crop Frame (Fixed Stage Size, Exact Aspect Frame) */}
        <div
          ref={stageRef}
          className="flex h-[292px] items-center justify-center rounded-xl border border-[#E3E8F2] bg-[#0B1F4D]/5 p-3"
        >
          <div
            ref={frameRef}
            style={{
              width: `${frameSize.w}px`,
              height: `${frameSize.h}px`,
            }}
            className="relative shrink-0 overflow-hidden rounded-lg border-2 border-[#C81E3A] bg-[#071535] cursor-grab active:cursor-grabbing select-none touch-none shadow-md"
            onMouseDown={(e) => {
              e.preventDefault();
              setDragging(true);
              dragStartRef.current = {
                clientX: e.clientX,
                clientY: e.clientY,
                panX: clampedPan.x,
                panY: clampedPan.y,
              };
            }}
            onMouseMove={(e) => {
              if (!dragging) return;
              const next = clampPan(
                dragStartRef.current.panX + (e.clientX - dragStartRef.current.clientX),
                dragStartRef.current.panY + (e.clientY - dragStartRef.current.clientY)
              );
              setPan(next);
            }}
            onMouseUp={() => setDragging(false)}
            onMouseLeave={() => setDragging(false)}
            onTouchStart={(e) => {
              if (e.touches.length !== 1) return;
              setDragging(true);
              dragStartRef.current = {
                clientX: e.touches[0].clientX,
                clientY: e.touches[0].clientY,
                panX: clampedPan.x,
                panY: clampedPan.y,
              };
            }}
            onTouchMove={(e) => {
              if (!dragging || e.touches.length !== 1) return;
              const next = clampPan(
                dragStartRef.current.panX +
                  (e.touches[0].clientX - dragStartRef.current.clientX),
                dragStartRef.current.panY +
                  (e.touches[0].clientY - dragStartRef.current.clientY)
              );
              setPan(next);
            }}
            onTouchEnd={() => setDragging(false)}
          >
            {imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={imgRef}
                src={imageUrl}
                alt="Crop preview"
                draggable={false}
                onLoad={(e) => {
                  const el = e.currentTarget;
                  setNatSize({ w: el.naturalWidth, h: el.naturalHeight });
                }}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: `${dispW}px`,
                  height: `${dispH}px`,
                  maxWidth: "none",
                  maxHeight: "none",
                  transform: `translate(calc(-50% + ${clampedPan.x}px), calc(-50% + ${clampedPan.y}px))`,
                }}
                className="pointer-events-none select-none"
              />
            )}
            <div className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-white">
              <Move className="h-3 w-3" /> Drag to reposition
            </div>
          </div>
        </div>

        {/* Zoom, Quality & Name */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-xl border border-[#E3E8F2] bg-[#F9FBFE] p-3.5">
          <label className="flex items-center gap-2 text-[11px] font-semibold text-[#0B1F4D]">
            <ZoomIn className="h-3.5 w-3.5 shrink-0 text-[#0B1F4D]" />
            <span className="w-16 shrink-0">Zoom ({zoom.toFixed(1)}×)</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-[#0B1F4D] cursor-pointer"
            />
          </label>
          <label className="flex items-center gap-2 text-[11px] font-semibold text-[#0B1F4D]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C81E3A]" />
            <span className="w-20 shrink-0">WebP ({quality}%)</span>
            <input
              type="range"
              min={55}
              max={95}
              step={1}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-[#C81E3A] cursor-pointer"
            />
          </label>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-[#0B1F4D] mb-1">
              Image Name / Alt Text
            </label>
            <input
              type="text"
              value={customAlt}
              onChange={(e) => setCustomAlt(e.target.value)}
              placeholder="e.g. Home Page Riyadh Skyline"
              className="w-full rounded-lg border border-[#D8E0EE] bg-white px-3 py-1.5 text-xs"
            />
          </div>
        </div>

        {/* Footer with Size Comparison */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#E3E8F2]">
          <div className="text-xs text-slate-600">
            <span>Original: </span>
            <strong className="text-[#0B1F4D]">{formatBytes(file.size)}</strong>
            {estimatedSize !== null && (
              <>
                <span className="mx-1.5">→</span>
                <span>Optimized WebP: </span>
                <strong className="text-emerald-700">
                  {formatBytes(estimatedSize)}
                </strong>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-[#D8E0EE] px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={handleUpload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>
                {uploading ? "Optimizing & Uploading..." : "Crop & Upload WebP"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
