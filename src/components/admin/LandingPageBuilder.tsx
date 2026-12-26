"use client";

import React, { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ExternalLink,
  GripVertical,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  LayoutTemplate,
  Sparkles,
  FileText,
  FormInput,
  HelpCircle,
  MessageSquareQuote,
  Megaphone,
} from "lucide-react";
import type { DbMediaAsset, DbPage, LandingBlock } from "@/lib/cms";
import { ImagePickerField } from "./MediaPickerModal";
import { useConfirm } from "./ConfirmModal";

const BLOCK_PALETTE: {
  type: LandingBlock["type"];
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    type: "hero",
    label: "Hero Banner",
    desc: "Headline, subtitle, background image & CTA",
    icon: LayoutTemplate,
  },
  {
    type: "features",
    label: "Features / Benefits",
    desc: "3-column highlight cards",
    icon: Sparkles,
  },
  {
    type: "content",
    label: "Content & Image",
    desc: "Split text section with image",
    icon: FileText,
  },
  {
    type: "quote_form",
    label: "Lead / Quote Form",
    desc: "Placeable consultation & quote form",
    icon: FormInput,
  },
  {
    type: "faq",
    label: "FAQ Section",
    desc: "Expandable Q&A accordion",
    icon: HelpCircle,
  },
  {
    type: "testimonials",
    label: "Testimonials",
    desc: "Client reviews showcase",
    icon: MessageSquareQuote,
  },
  {
    type: "cta",
    label: "CTA Banner",
    desc: "Conversion call-to-action strip",
    icon: Megaphone,
  },
];

function createDefaultBlock(type: LandingBlock["type"]): LandingBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case "hero":
      return {
        id,
        type,
        title: "Start Your Saudi Business with Confidence",
        subtitle:
          "100% foreign ownership, MISA Investor License, CR, VAT, Qiwa, Mudad & Balady handled end-to-end.",
        image: "/images/hero-riyadh.jpg",
        buttonLabel: "Get Free Consultation",
        buttonHref: "#quote-form",
      };
    case "features":
      return {
        id,
        type,
        title: "Why Founders Choose Us",
        subtitle: "Everything you need for a compliant Saudi launch.",
        items: [
          {
            title: "MISA & CR Licensing",
            desc: "Verified investor licensing and commercial registration in Riyadh.",
          },
          {
            title: "Full Portal Setup",
            desc: "ZATCA VAT, Qiwa, Muqeem, GOSI, Mudad, SPL & Balady completed.",
          },
          {
            title: "Direct Riyadh Office",
            desc: "On-ground support in Al Futah with English, Bangla, Arabic, Hindi & Urdu.",
          },
        ],
      };
    case "content":
      return {
        id,
        type,
        title: "Complete Saudi Company Formation Package",
        body: "Our Riyadh advisory desk manages every step from Parent Company document review to active operations.",
        image: "/images/advisory-office.jpg",
      };
    case "quote_form":
      return {
        id,
        type,
        title: "Request Your Free Consultation & Quote",
        subtitle:
          "Fill out the form below and our Riyadh specialists will reply on WhatsApp.",
      };
    case "faq":
      return {
        id,
        type,
        title: "Frequently Asked Questions",
        items: [
          {
            title: "Can foreigners own 100% of a Saudi company?",
            desc: "Yes, under MISA regulations most commercial, service, and tech activities allow 100% foreign ownership.",
          },
          {
            title: "How long does MISA & CR issuance take?",
            desc: "Typically 5–10 business days once parent company documents are verified.",
          },
        ],
      };
    case "testimonials":
      return {
        id,
        type,
        title: "Trusted by Founders Across Saudi Arabia",
        subtitle: "Verified client experiences.",
      };
    case "cta":
      return {
        id,
        type,
        title: "Ready to Launch in Riyadh?",
        subtitle: "Speak directly with our Business Support & Security team today.",
        buttonLabel: "Book Free Consultation",
        buttonHref: "/book",
      };
  }
}

function buildInitialBlocks(p?: DbPage | null): LandingBlock[] {
  if (!p) {
    return [
      createDefaultBlock("hero"),
      createDefaultBlock("features"),
      createDefaultBlock("quote_form"),
    ];
  }
  if (p.sections_i18n?.blocks && p.sections_i18n.blocks.length > 0) {
    return p.sections_i18n.blocks;
  }
  return [
    {
      id: "blk-hero-init",
      type: "hero",
      title: p.title_i18n?.en || "",
      subtitle: p.subtitle_i18n?.en || "",
      image: p.hero_image || "/images/hero-riyadh.jpg",
      buttonLabel: p.cta_label_i18n?.en || "Free Consultation",
      buttonHref: p.cta_href || "/book",
    },
    ...(p.sections_i18n?.en || []).map((s, idx) => ({
      id: `blk-sec-${idx}`,
      type: "content" as const,
      title: s.heading,
      body: s.body,
      image: "/images/advisory-office.jpg",
    })),
    createDefaultBlock("quote_form"),
  ];
}

export function LandingPageBuilder({
  pages,
  media,
  pageAction = null,
  editPageId = null,
  onNavigateAction,
  onRefresh,
  onMediaUploaded,
  onNotify,
}: {
  pages: DbPage[];
  media: DbMediaAsset[];
  pageAction?: "create" | "edit" | null;
  editPageId?: string | null;
  onNavigateAction?: (action: "create" | "edit" | null, id?: string) => void;
  onRefresh: () => Promise<void>;
  onMediaUploaded: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const { askConfirm, confirmModal } = useConfirm();
  const editingPage =
    pageAction === "edit" && editPageId
      ? pages.find((p) => p.id === editPageId) || null
      : null;

  const handleDelete = async (id: string) => {
    const ok = await askConfirm({
      title: "Delete Landing Page",
      message: "Are you sure you want to delete this landing page?",
      confirmLabel: "Delete",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/pages/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Landing page deleted.");
      await onRefresh();
    }
  };

  if (pageAction === "create" || pageAction === "edit") {
    if (pageAction === "edit" && !editingPage) {
      return (
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-600">
            Landing page not found or still loading...
          </p>
          <button
            type="button"
            onClick={() => onNavigateAction?.(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8F2] px-4 py-2 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Landing Pages</span>
          </button>
        </div>
      );
    }

    return (
      <LandingPageEditor
        key={pageAction === "edit" ? `edit-${editingPage?.id}` : "create"}
        initialPage={editingPage}
        media={media}
        onCancel={() => onNavigateAction?.(null)}
        onSaved={async () => {
          await onRefresh();
          onNavigateAction?.(null);
        }}
        onMediaUploaded={onMediaUploaded}
        onNotify={onNotify}
      />
    );
  }

  return (
    <div className="space-y-6">
      {confirmModal}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            Commercial Landing Page Builder (/p/[slug])
          </h2>
          <p className="text-xs text-slate-500">
            Drag &amp; drop sections (Hero, Features, Quote Form, FAQ, Testimonials, CTA) in any order.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateAction?.("create")}
          className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#A6162E] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Landing Page</span>
        </button>
      </div>

      {/* Existing Pages List */}
      <div className="space-y-3">
        {pages.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-5 flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#0B1F4D]">
                  {p.title_i18n?.en}
                </h3>
                <span className="rounded-full bg-[#F6F8FB] px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                  {p.sections_i18n?.blocks?.length
                    ? `${p.sections_i18n.blocks.length} modular blocks`
                    : "Standard"}
                </span>
              </div>
              <p className="text-xs text-slate-500">/p/{p.slug}</p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`/p/${p.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-[#E3E8F2] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>View</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigateAction?.("edit", p.id)}
                className="inline-flex items-center gap-1 rounded-md border border-[#E3E8F2] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit Builder</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                className="rounded-md border border-rose-200 p-1.5 text-rose-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LandingPageEditor({
  initialPage,
  media,
  onCancel,
  onSaved,
  onMediaUploaded,
  onNotify,
}: {
  initialPage: DbPage | null;
  media: DbMediaAsset[];
  onCancel: () => void;
  onSaved: () => Promise<void>;
  onMediaUploaded: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const editingId = initialPage?.id || null;
  const [slug, setSlug] = useState(initialPage?.slug || "");
  const [titleEn, setTitleEn] = useState(initialPage?.title_i18n?.en || "");
  const [isPublished, setIsPublished] = useState(
    initialPage ? initialPage.is_published : true
  );
  const [blocks, setBlocks] = useState<LandingBlock[]>(() =>
    buildInitialBlocks(initialPage)
  );
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const addBlock = (type: LandingBlock["type"]) => {
    setBlocks((prev) => [...prev, createDefaultBlock(type)]);
  };

  const updateBlock = (idx: number, patch: Partial<LandingBlock>) => {
    setBlocks((prev) =>
      prev.map((b, i) => (i === idx ? { ...b, ...patch } : b))
    );
  };

  const removeBlock = (idx: number) => {
    setBlocks((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveBlock = (from: number, to: number) => {
    if (to < 0 || to >= blocks.length || from === to) return;
    setBlocks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const heroBlock = blocks.find((b) => b.type === "hero");
    const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");

    const payload = {
      slug: cleanSlug,
      template: "modular",
      isPublished,
      heroImage: heroBlock?.image || "/images/hero-riyadh.jpg",
      ctaHref: heroBlock?.buttonHref || "/book",
      title: { en: titleEn || heroBlock?.title || cleanSlug, hi: "", ur: "" },
      subtitle: { en: heroBlock?.subtitle || "", hi: "", ur: "" },
      ctaLabel: {
        en: heroBlock?.buttonLabel || "Free Consultation",
        hi: "",
        ur: "",
      },
      sections: {
        blocks,
        en: [],
        hi: [],
        ur: [],
      },
    };

    try {
      const res = await fetch(
        editingId ? `/api/v1/pages/${editingId}` : "/api/v1/pages",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save landing page");
      } else {
        onNotify(
          editingId ? "Landing page updated!" : "Landing page created!"
        );
        await onSaved();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            {editingId ? "Edit Landing Page" : "Create Commercial Landing Page"}
          </h2>
          <p className="text-xs text-slate-500">
            Drag &amp; drop sections (Hero, Features, Quote Form, FAQ, Testimonials, CTA) in any order.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8F2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Landing Pages</span>
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-6 shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-[#E3E8F2] pb-3">
          <h3 className="text-base font-extrabold text-[#0B1F4D]">
            {editingId ? "Page Builder Settings" : "New Page Builder Settings"}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

          {/* Page Meta */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Page Title *
              </label>
              <input
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g. MISA Investor Offer 2026"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                URL Slug * (/p/your-slug)
              </label>
              <input
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="misa-offer-2026"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                />
                <span>Published &amp; Live</span>
              </label>
            </div>
          </div>

          {/* Add Block Palette */}
          <div className="rounded-xl border border-[#E3E8F2] bg-[#F6F8FB] p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#0B1F4D]">
              + Add Section Block (click to append, then drag to reorder):
            </p>
            <div className="flex flex-wrap gap-2">
              {BLOCK_PALETTE.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => addBlock(item.type)}
                    title={item.desc}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8E0EE] bg-white px-3 py-2 text-xs font-semibold text-[#0B1F4D] hover:border-[#C81E3A] hover:text-[#C81E3A] transition-colors cursor-pointer"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>+ {item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Draggable Section Blocks List */}
          <div className="space-y-4">
            {blocks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
                No sections yet. Click a block button above to start building your landing page.
              </div>
            ) : (
              blocks.map((blk, idx) => {
                const meta = BLOCK_PALETTE.find((p) => p.type === blk.type);
                return (
                  <div
                    key={blk.id}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIdx !== null) moveBlock(dragIdx, idx);
                      setDragIdx(null);
                    }}
                    className={`rounded-2xl border bg-[#F9FBFE] p-5 space-y-4 transition-all ${
                      dragIdx === idx
                        ? "border-[#C81E3A] opacity-60"
                        : "border-[#D8E0EE]"
                    }`}
                  >
                    {/* Block Header */}
                    <div className="flex items-center justify-between gap-2 border-b border-[#E3E8F2] pb-2.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="cursor-grab text-slate-400 hover:text-[#0B1F4D]"
                          title="Drag to reorder"
                        >
                          <GripVertical className="h-4 w-4" />
                        </span>
                        <span className="rounded-md bg-[#0B1F4D] px-2.5 py-0.5 text-[11px] font-bold text-white">
                          #{idx + 1} · {meta?.label || blk.type}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, idx - 1)}
                          disabled={idx === 0}
                          className="rounded-md border border-[#E3E8F2] bg-white p-1.5 text-slate-600 disabled:opacity-35 cursor-pointer"
                          title="Move Up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, idx + 1)}
                          disabled={idx === blocks.length - 1}
                          className="rounded-md border border-[#E3E8F2] bg-white p-1.5 text-slate-600 disabled:opacity-35 cursor-pointer"
                          title="Move Down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(idx)}
                          className="rounded-md border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Remove Block"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Block Fields */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Section Title / Headline
                        </label>
                        <input
                          value={blk.title || ""}
                          onChange={(e) =>
                            updateBlock(idx, { title: e.target.value })
                          }
                          className="w-full rounded-lg border border-[#D8E0EE] bg-white px-3 py-2 text-sm"
                        />
                      </div>

                      {(blk.type === "hero" ||
                        blk.type === "features" ||
                        blk.type === "quote_form" ||
                        blk.type === "testimonials" ||
                        blk.type === "cta") && (
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Subtitle
                          </label>
                          <input
                            value={blk.subtitle || ""}
                            onChange={(e) =>
                              updateBlock(idx, { subtitle: e.target.value })
                            }
                            className="w-full rounded-lg border border-[#D8E0EE] bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      )}
                    </div>

                    {blk.type === "content" && (
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Body Content
                        </label>
                        <textarea
                          rows={3}
                          value={blk.body || ""}
                          onChange={(e) =>
                            updateBlock(idx, { body: e.target.value })
                          }
                          className="w-full rounded-lg border border-[#D8E0EE] bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    )}

                    {(blk.type === "hero" || blk.type === "content") && (
                      <ImagePickerField
                        label="Section Image (Browse Media Library)"
                        value={blk.image || ""}
                        media={media}
                        onChange={(url) => updateBlock(idx, { image: url })}
                        onMediaUploaded={onMediaUploaded}
                      />
                    )}

                    {(blk.type === "hero" || blk.type === "cta") && (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Button Label
                          </label>
                          <input
                            value={blk.buttonLabel || ""}
                            onChange={(e) =>
                              updateBlock(idx, { buttonLabel: e.target.value })
                            }
                            className="w-full rounded-lg border border-[#D8E0EE] bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Button Link (e.g. #quote-form or /book)
                          </label>
                          <input
                            value={blk.buttonHref || ""}
                            onChange={(e) =>
                              updateBlock(idx, { buttonHref: e.target.value })
                            }
                            className="w-full rounded-lg border border-[#D8E0EE] bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    {(blk.type === "features" || blk.type === "faq") && (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0B1F4D]">
                            {blk.type === "faq"
                              ? "Q&A Items"
                              : "Feature Cards"}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateBlock(idx, {
                                items: [
                                  ...(blk.items || []),
                                  {
                                    title:
                                      blk.type === "faq"
                                        ? "New Question?"
                                        : "New Feature",
                                    desc: "Description...",
                                  },
                                ],
                              })
                            }
                            className="text-xs font-bold text-[#C81E3A] hover:underline cursor-pointer"
                          >
                            + Add Item
                          </button>
                        </div>

                        {(blk.items || []).map((it, itemIdx) => (
                          <div
                            key={itemIdx}
                            className="grid grid-cols-1 gap-2 rounded-lg border border-[#E3E8F2] bg-white p-3 sm:grid-cols-12 items-start"
                          >
                            <input
                              value={it.title}
                              onChange={(e) => {
                                const next = [...(blk.items || [])];
                                next[itemIdx] = {
                                  ...next[itemIdx],
                                  title: e.target.value,
                                };
                                updateBlock(idx, { items: next });
                              }}
                              placeholder={
                                blk.type === "faq" ? "Question" : "Feature Title"
                              }
                              className="sm:col-span-4 rounded border border-[#D8E0EE] px-2.5 py-1.5 text-xs font-semibold"
                            />
                            <input
                              value={it.desc}
                              onChange={(e) => {
                                const next = [...(blk.items || [])];
                                next[itemIdx] = {
                                  ...next[itemIdx],
                                  desc: e.target.value,
                                };
                                updateBlock(idx, { items: next });
                              }}
                              placeholder={
                                blk.type === "faq" ? "Answer" : "Description"
                              }
                              className="sm:col-span-7 rounded border border-[#D8E0EE] px-2.5 py-1.5 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = (blk.items || []).filter(
                                  (_, i) => i !== itemIdx
                                );
                                updateBlock(idx, { items: next });
                              }}
                              className="sm:col-span-1 text-rose-500 hover:text-rose-700 text-xs font-bold py-1.5 cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-[#E3E8F2] pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-[#E3E8F2] px-4 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>{saving ? "Saving..." : "Save & Publish Page"}</span>
            </button>
          </div>
      </form>
    </div>
  );
}
