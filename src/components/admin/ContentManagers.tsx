"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Check, X, ExternalLink } from "lucide-react";
import type { DbFaq, DbMediaAsset, DbPage, DbPost, DbTestimonial } from "@/lib/cms";
import { ImagePickerField } from "./MediaPickerModal";
import { useConfirm } from "./ConfirmModal";

export function PagesManager({
  pages,
  onRefresh,
  onNotify,
}: {
  pages: DbPage[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { askConfirm, confirmModal } = useConfirm();
  const [form, setForm] = useState({
    slug: "",
    isPublished: true,
    heroImage: "/images/hero-riyadh.jpg",
    ctaHref: "/book",
    titleEn: "",
    titleHi: "",
    titleUr: "",
    subEn: "",
    subHi: "",
    subUr: "",
    ctaEn: "Book Free Consultation",
    secHeadingEn: "",
    secBodyEn: "",
  });

  const openNew = () => {
    setEditingId(null);
    setForm({
      slug: "",
      isPublished: true,
      heroImage: "/images/hero-riyadh.jpg",
      ctaHref: "/book",
      titleEn: "",
      titleHi: "",
      titleUr: "",
      subEn: "",
      subHi: "",
      subUr: "",
      ctaEn: "Book Free Consultation",
      secHeadingEn: "Why Choose Business Support & Security",
      secBodyEn: "",
    });
    setShowForm(true);
  };

  const openEdit = (p: DbPage) => {
    setEditingId(p.id);
    const firstSec = p.sections_i18n?.en?.[0];
    setForm({
      slug: p.slug,
      isPublished: p.is_published,
      heroImage: p.hero_image || "/images/hero-riyadh.jpg",
      ctaHref: p.cta_href || "/book",
      titleEn: p.title_i18n?.en || "",
      titleHi: p.title_i18n?.hi || "",
      titleUr: p.title_i18n?.ur || "",
      subEn: p.subtitle_i18n?.en || "",
      subHi: p.subtitle_i18n?.hi || "",
      subUr: p.subtitle_i18n?.ur || "",
      ctaEn: p.cta_label_i18n?.en || "Book Free Consultation",
      secHeadingEn: firstSec?.heading || "",
      secBodyEn: firstSec?.body || "",
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      slug: form.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      template: "landing",
      isPublished: form.isPublished,
      heroImage: form.heroImage,
      ctaHref: form.ctaHref,
      title: {
        en: form.titleEn,
        hi: form.titleHi || form.titleEn,
        ur: form.titleUr || form.titleEn,
      },
      subtitle: {
        en: form.subEn,
        hi: form.subHi || form.subEn,
        ur: form.subUr || form.subEn,
      },
      ctaLabel: {
        en: form.ctaEn || "Book Free Consultation",
        hi: form.ctaEn,
        ur: form.ctaEn,
      },
      sections: {
        en: form.secHeadingEn
          ? [{ heading: form.secHeadingEn, body: form.secBodyEn }]
          : [],
        hi: [],
        ur: [],
      },
    };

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
      onNotify(data.error || "Failed to save page");
    } else {
      onNotify(editingId ? "Page updated!" : "Landing page created!");
      setShowForm(false);
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await askConfirm({
      title: "Delete Landing Page",
      message: "Are you sure you want to delete this landing page?",
      confirmLabel: "Delete",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/pages/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Page deleted.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-5">
      {confirmModal}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            Dynamic Pages &amp; Ad Landing Pages (/p/[slug])
          </h2>
          <p className="text-xs text-slate-500">
            Create campaign landing pages or custom info pages without a developer.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Landing Page</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4"
        >
          <div className="flex justify-between items-center border-b border-[#E3E8F2] pb-2">
            <h3 className="text-sm font-bold text-[#0B1F4D]">
              {editingId ? "Edit Page" : "Create Landing Page"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer text-slate-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                URL Slug * (e.g. misa-offer)
              </label>
              <input
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Hero Banner Image URL
              </label>
              <input
                value={form.heroImage}
                onChange={(e) =>
                  setForm({ ...form, heroImage: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm({ ...form, isPublished: e.target.checked })
                  }
                />
                <span>Published</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Headline (EN) *
              </label>
              <input
                required
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Headline (HI)
              </label>
              <input
                value={form.titleHi}
                onChange={(e) => setForm({ ...form, titleHi: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Headline (UR)
              </label>
              <input
                dir="rtl"
                value={form.titleUr}
                onChange={(e) => setForm({ ...form, titleUr: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Subtitle (EN)
              </label>
              <textarea
                rows={2}
                value={form.subEn}
                onChange={(e) => setForm({ ...form, subEn: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Subtitle (HI)
              </label>
              <textarea
                rows={2}
                value={form.subHi}
                onChange={(e) => setForm({ ...form, subHi: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Subtitle (UR)
              </label>
              <textarea
                rows={2}
                dir="rtl"
                value={form.subUr}
                onChange={(e) => setForm({ ...form, subUr: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Body Section Heading
              </label>
              <input
                value={form.secHeadingEn}
                onChange={(e) =>
                  setForm({ ...form, secHeadingEn: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                CTA Button Link (/book or /contact)
              </label>
              <input
                value={form.ctaHref}
                onChange={(e) => setForm({ ...form, ctaHref: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Body Section Content
            </label>
            <textarea
              rows={3}
              value={form.secBodyEn}
              onChange={(e) =>
                setForm({ ...form, secBodyEn: e.target.value })
              }
              className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Save Landing Page</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {pages.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-5 flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <h3 className="text-base font-bold text-[#0B1F4D]">
                {p.title_i18n?.en}
              </h3>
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
                onClick={() => openEdit(p)}
                className="inline-flex items-center gap-1 rounded-md border border-[#E3E8F2] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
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

export function PostsManager({
  posts,
  media,
  onRefresh,
  onNotify,
}: {
  posts: DbPost[];
  media: DbMediaAsset[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { askConfirm, confirmModal } = useConfirm();
  const [form, setForm] = useState({
    slug: "",
    category: "Licensing",
    coverImage: "/images/hero-riyadh.jpg",
    isPublished: true,
    titleEn: "",
    titleHi: "",
    titleUr: "",
    excerptEn: "",
    excerptHi: "",
    excerptUr: "",
    contentEn: "",
    contentHi: "",
    contentUr: "",
  });

  const openNew = () => {
    setEditingId(null);
    setForm({
      slug: "",
      category: "Licensing",
      coverImage: "/images/hero-riyadh.jpg",
      isPublished: true,
      titleEn: "",
      titleHi: "",
      titleUr: "",
      excerptEn: "",
      excerptHi: "",
      excerptUr: "",
      contentEn: "",
      contentHi: "",
      contentUr: "",
    });
    setShowForm(true);
  };

  const openEdit = (p: DbPost) => {
    setEditingId(p.id);
    setForm({
      slug: p.slug,
      category: p.category,
      coverImage: p.cover_image || "/images/hero-riyadh.jpg",
      isPublished: p.is_published,
      titleEn: p.title_i18n?.en || "",
      titleHi: p.title_i18n?.hi || "",
      titleUr: p.title_i18n?.ur || "",
      excerptEn: p.excerpt_i18n?.en || "",
      excerptHi: p.excerpt_i18n?.hi || "",
      excerptUr: p.excerpt_i18n?.ur || "",
      contentEn: p.content_i18n?.en || "",
      contentHi: p.content_i18n?.hi || "",
      contentUr: p.content_i18n?.ur || "",
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      slug: form.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      category: form.category,
      coverImage: form.coverImage,
      isPublished: form.isPublished,
      title: {
        en: form.titleEn,
        hi: form.titleHi || form.titleEn,
        ur: form.titleUr || form.titleEn,
      },
      excerpt: {
        en: form.excerptEn,
        hi: form.excerptHi || form.excerptEn,
        ur: form.excerptUr || form.excerptEn,
      },
      content: {
        en: form.contentEn,
        hi: form.contentHi || form.contentEn,
        ur: form.contentUr || form.contentEn,
      },
    };

    const res = await fetch(
      editingId ? `/api/v1/posts/${editingId}` : "/api/v1/posts",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed to save article");
    } else {
      onNotify(editingId ? "Article updated!" : "Article published!");
      setShowForm(false);
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await askConfirm({
      title: "Delete Article",
      message: "Are you sure you want to delete this blog post?",
      confirmLabel: "Delete",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Article deleted.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-5">
      {confirmModal}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            Blog &amp; News Manager ({posts.length})
          </h2>
          <p className="text-xs text-slate-500">
            Publish multilingual guides, Saudi regulatory updates, and SEO news.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Article</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4"
        >
          <div className="flex justify-between items-center border-b border-[#E3E8F2] pb-2">
            <h3 className="text-sm font-bold text-[#0B1F4D]">
              {editingId ? "Edit Article" : "Publish New Article"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer text-slate-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Slug *</label>
              <input
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="saudi-vat-guide-2026"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Category
              </label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <ImagePickerField
            label="Cover Image"
            value={form.coverImage}
            media={media}
            onChange={(url) => setForm({ ...form, coverImage: url })}
            onMediaUploaded={onRefresh}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Title (EN) *
              </label>
              <input
                required
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Title (HI)
              </label>
              <input
                value={form.titleHi}
                onChange={(e) => setForm({ ...form, titleHi: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Title (UR)
              </label>
              <input
                dir="rtl"
                value={form.titleUr}
                onChange={(e) => setForm({ ...form, titleUr: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Excerpt (EN) *
              </label>
              <textarea
                rows={2}
                required
                value={form.excerptEn}
                onChange={(e) =>
                  setForm({ ...form, excerptEn: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Excerpt (HI)
              </label>
              <textarea
                rows={2}
                value={form.excerptHi}
                onChange={(e) =>
                  setForm({ ...form, excerptHi: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Excerpt (UR)
              </label>
              <textarea
                rows={2}
                dir="rtl"
                value={form.excerptUr}
                onChange={(e) =>
                  setForm({ ...form, excerptUr: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Content (EN) *
              </label>
              <textarea
                rows={5}
                required
                value={form.contentEn}
                onChange={(e) =>
                  setForm({ ...form, contentEn: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Content (HI)
              </label>
              <textarea
                rows={5}
                value={form.contentHi}
                onChange={(e) =>
                  setForm({ ...form, contentHi: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Content (UR)
              </label>
              <textarea
                rows={5}
                dir="rtl"
                value={form.contentUr}
                onChange={(e) =>
                  setForm({ ...form, contentUr: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) =>
                  setForm({ ...form, isPublished: e.target.checked })
                }
              />
              <span>Published</span>
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Save Article</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {posts.map((p) => (
          <div
            key={p.id}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-5 flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <span className="rounded bg-[#FDF2F4] px-2 py-0.5 text-[11px] font-bold text-[#C81E3A]">
                {p.category}
              </span>
              <h3 className="mt-1.5 text-base font-bold text-[#0B1F4D]">
                {p.title_i18n?.en}
              </h3>
              <p className="text-xs text-slate-500">/blog/{p.slug}</p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`/blog/${p.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-[#E3E8F2] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>View</span>
              </a>
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="inline-flex items-center gap-1 rounded-md border border-[#E3E8F2] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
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

export function FaqsManager({
  faqs,
  onRefresh,
  onNotify,
}: {
  faqs: DbFaq[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { askConfirm, confirmModal } = useConfirm();
  const [form, setForm] = useState({
    category: "General",
    sortOrder: 1,
    isPublished: true,
    qEn: "",
    qHi: "",
    qUr: "",
    aEn: "",
    aHi: "",
    aUr: "",
  });

  const openNew = () => {
    setEditingId(null);
    setForm({
      category: "General",
      sortOrder: faqs.length + 1,
      isPublished: true,
      qEn: "",
      qHi: "",
      qUr: "",
      aEn: "",
      aHi: "",
      aUr: "",
    });
    setShowForm(true);
  };

  const openEdit = (f: DbFaq) => {
    setEditingId(f.id);
    setForm({
      category: f.category,
      sortOrder: f.sort_order,
      isPublished: f.is_published,
      qEn: f.question_i18n?.en || "",
      qHi: f.question_i18n?.hi || "",
      qUr: f.question_i18n?.ur || "",
      aEn: f.answer_i18n?.en || "",
      aHi: f.answer_i18n?.hi || "",
      aUr: f.answer_i18n?.ur || "",
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      category: form.category,
      sortOrder: Number(form.sortOrder),
      isPublished: form.isPublished,
      question: {
        en: form.qEn,
        hi: form.qHi || form.qEn,
        ur: form.qUr || form.qEn,
      },
      answer: {
        en: form.aEn,
        hi: form.aHi || form.aEn,
        ur: form.aUr || form.aEn,
      },
    };
    const res = await fetch(
      editingId ? `/api/v1/faqs/${editingId}` : "/api/v1/faqs",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      onNotify(editingId ? "FAQ updated!" : "FAQ added!");
      setShowForm(false);
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await askConfirm({
      title: "Delete FAQ",
      message: "Are you sure you want to delete this FAQ?",
      confirmLabel: "Delete",
    });
    if (!ok) return;
    await fetch(`/api/v1/faqs/${id}`, { method: "DELETE" });
    onNotify("FAQ deleted.");
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      {confirmModal}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-[#0B1F4D]">
          FAQ Manager ({faqs.length})
        </h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add FAQ</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Question (EN) *
              </label>
              <input
                required
                value={form.qEn}
                onChange={(e) => setForm({ ...form, qEn: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Question (HI)
              </label>
              <input
                value={form.qHi}
                onChange={(e) => setForm({ ...form, qHi: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Question (UR)
              </label>
              <input
                dir="rtl"
                value={form.qUr}
                onChange={(e) => setForm({ ...form, qUr: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Answer (EN) *
              </label>
              <textarea
                rows={3}
                required
                value={form.aEn}
                onChange={(e) => setForm({ ...form, aEn: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Answer (HI)
              </label>
              <textarea
                rows={3}
                value={form.aHi}
                onChange={(e) => setForm({ ...form, aHi: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Answer (UR)
              </label>
              <textarea
                rows={3}
                dir="rtl"
                value={form.aUr}
                onChange={(e) => setForm({ ...form, aUr: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-[#E3E8F2] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Save FAQ
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {faqs.map((f) => (
          <div
            key={f.id}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-5 flex items-start justify-between gap-4"
          >
            <div>
              <h3 className="text-sm font-bold text-[#0B1F4D]">
                {f.question_i18n?.en}
              </h3>
              <p className="mt-1 text-xs text-slate-600">{f.answer_i18n?.en}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(f)}
                className="rounded-md border border-[#E3E8F2] p-1.5 text-[#0B1F4D] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(f.id)}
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

export function TestimonialsManager({
  testimonials,
  onRefresh,
  onNotify,
}: {
  testimonials: DbTestimonial[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { askConfirm, confirmModal } = useConfirm();
  const [form, setForm] = useState({
    clientName: "",
    companyOrCountry: "",
    rating: 5,
    quoteEn: "",
    quoteHi: "",
    quoteUr: "",
  });

  const openNew = () => {
    setEditingId(null);
    setForm({
      clientName: "",
      companyOrCountry: "",
      rating: 5,
      quoteEn: "",
      quoteHi: "",
      quoteUr: "",
    });
    setShowForm(true);
  };

  const openEdit = (tItem: DbTestimonial) => {
    setEditingId(tItem.id);
    setForm({
      clientName: tItem.client_name,
      companyOrCountry: tItem.company_or_country,
      rating: tItem.rating,
      quoteEn: tItem.quote_i18n?.en || "",
      quoteHi: tItem.quote_i18n?.hi || "",
      quoteUr: tItem.quote_i18n?.ur || "",
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      clientName: form.clientName,
      companyOrCountry: form.companyOrCountry,
      rating: Number(form.rating),
      isFeatured: true,
      isPublished: true,
      quote: {
        en: form.quoteEn,
        hi: form.quoteHi || form.quoteEn,
        ur: form.quoteUr || form.quoteEn,
      },
    };
    const res = await fetch(
      editingId ? `/api/v1/testimonials/${editingId}` : "/api/v1/testimonials",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (res.ok) {
      onNotify(editingId ? "Testimonial updated!" : "Testimonial added!");
      setShowForm(false);
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await askConfirm({
      title: "Delete Review",
      message: "Are you sure you want to delete this client review?",
      confirmLabel: "Delete",
    });
    if (!ok) return;
    await fetch(`/api/v1/testimonials/${id}`, { method: "DELETE" });
    onNotify("Review deleted.");
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      {confirmModal}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-[#0B1F4D]">
          Testimonials &amp; Client Reviews ({testimonials.length})
        </h2>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Review</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Client Name *
              </label>
              <input
                required
                value={form.clientName}
                onChange={(e) =>
                  setForm({ ...form, clientName: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Company / Country
              </label>
              <input
                value={form.companyOrCountry}
                onChange={(e) =>
                  setForm({ ...form, companyOrCountry: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Rating (1–5)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={form.rating}
                onChange={(e) =>
                  setForm({ ...form, rating: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Review (EN) *
              </label>
              <textarea
                rows={3}
                required
                value={form.quoteEn}
                onChange={(e) => setForm({ ...form, quoteEn: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Review (HI)
              </label>
              <textarea
                rows={3}
                value={form.quoteHi}
                onChange={(e) => setForm({ ...form, quoteHi: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Review (UR)
              </label>
              <textarea
                rows={3}
                dir="rtl"
                value={form.quoteUr}
                onChange={(e) => setForm({ ...form, quoteUr: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-[#E3E8F2] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Save Review
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {testimonials.map((tItem) => (
          <div
            key={tItem.id}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-5 space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0B1F4D]">
                  {tItem.client_name}
                </h3>
                <p className="text-xs text-slate-500">
                  {tItem.company_or_country} · {tItem.rating}/5 ★
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(tItem)}
                  className="rounded-md border border-[#E3E8F2] p-1.5 text-[#0B1F4D] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(tItem.id)}
                  className="rounded-md border border-rose-200 p-1.5 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              “{tItem.quote_i18n?.en}”
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
