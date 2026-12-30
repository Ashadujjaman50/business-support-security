"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, ExternalLink, ArrowLeft, ChevronDown, Search } from "lucide-react";
import type { DbFaq, DbMediaAsset, DbPage, DbPost, DbTestimonial } from "@/lib/cms";
import { ImagePickerField } from "./MediaPickerModal";
import { useConfirm } from "./ConfirmModal";
import { ADMIN_LANGS, AdminLang, LangTabsBar } from "./LangTabsBar";

type LangMap = Record<AdminLang, string>;
const emptyLangMap = (): LangMap => ({ en: "", bn: "", ar: "", hi: "", ur: "" });

async function runAutoTranslate(
  fields: Record<string, string>
): Promise<Record<string, Record<string, string>> | null> {
  const res = await fetch("/api/v1/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
  });
  const data = await res.json();
  if (!res.ok) return null;
  return data.translations || null;
}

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

const DEFAULT_POST_CATEGORIES = [
  "Licensing",
  "Company Setup",
  "Tax & ZATCA",
  "PRO & Labor",
  "Visa & Iqama",
  "Compliance",
  "News & Updates",
];

function CategorySelect2({
  value,
  existingCategories,
  onChange,
}: {
  value: string;
  existingCategories: string[];
  onChange: (val: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [addingNew, setAddingNew] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const options = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const raw of [
      ...DEFAULT_POST_CATEGORIES,
      ...existingCategories,
      ...customCategories,
      value,
    ]) {
      const trimmed = (raw || "").trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(trimmed);
      }
    }
    return list;
  }, [existingCategories, customCategories, value]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((c) => c.toLowerCase().includes(q));
  }, [options, search]);

  const handleAddNew = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    setCustomCategories((prev) =>
      prev.some((c) => c.toLowerCase() === trimmed.toLowerCase())
        ? prev
        : [...prev, trimmed]
    );
    onChange(trimmed);
    setNewCategoryName("");
    setAddingNew(false);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <button
            type="button"
            onClick={() => {
              setOpen((v) => !v);
              setSearch("");
            }}
            className="flex w-full items-center justify-between rounded-lg border border-[#D8E0EE] bg-white px-3 py-2 text-left text-sm text-[#0B1F4D] hover:border-[#0B1F4D]/50 cursor-pointer"
          >
            <span className="truncate">{value || "Select category..."}</span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>

          {open && (
            <div className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-xl border border-[#D8E0EE] bg-white shadow-xl">
              <div className="flex items-center gap-2 border-b border-[#E3E8F2] px-3 py-2 bg-slate-50/70">
                <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search category..."
                  className="w-full bg-transparent text-xs text-[#0B1F4D] outline-none placeholder:text-slate-400"
                />
              </div>
              <div className="max-h-52 overflow-y-auto py-1">
                {filtered.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-slate-400">
                    No matching category.
                    {search.trim() && (
                      <button
                        type="button"
                        onClick={() => {
                          const trimmed = search.trim();
                          setCustomCategories((prev) => [...prev, trimmed]);
                          onChange(trimmed);
                          setOpen(false);
                          setSearch("");
                        }}
                        className="ml-1.5 font-semibold text-[#0B1F4D] hover:underline cursor-pointer"
                      >
                        + Add &ldquo;{search.trim()}&rdquo;
                      </button>
                    )}
                  </div>
                ) : (
                  filtered.map((cat) => {
                    const isSelected = cat.toLowerCase() === (value || "").trim().toLowerCase();
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          onChange(cat);
                          setOpen(false);
                          setSearch("");
                        }}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#0B1F4D]/8 font-bold text-[#0B1F4D]"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span className="truncate">{cat}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-[#C81E3A] shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setAddingNew((v) => !v);
            setOpen(false);
          }}
          title="Add new category"
          className="inline-flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-lg border border-[#D8E0EE] bg-[#0B1F4D] text-white hover:bg-[#071535] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {addingNew && (
        <div className="flex items-center gap-2 rounded-lg border border-[#D8E0EE] bg-slate-50 p-2">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddNew();
              } else if (e.key === "Escape") {
                setAddingNew(false);
              }
            }}
            placeholder="New category name..."
            autoFocus
            className="flex-1 rounded-md border border-[#D8E0EE] bg-white px-2.5 py-1.5 text-xs outline-none"
          />
          <button
            type="button"
            onClick={handleAddNew}
            className="rounded-md bg-[#0B1F4D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => {
              setAddingNew(false);
              setNewCategoryName("");
            }}
            className="rounded-md border border-[#D8E0EE] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

function buildPostForm(p: DbPost) {
  return {
    slug: p.slug,
    category: p.category,
    coverImage: p.cover_image || "",
    isPublished: p.is_published,
    title: {
      en: p.title_i18n?.en || "",
      bn: p.title_i18n?.bn || "",
      ar: p.title_i18n?.ar || "",
      hi: p.title_i18n?.hi || "",
      ur: p.title_i18n?.ur || "",
    },
    excerpt: {
      en: p.excerpt_i18n?.en || "",
      bn: p.excerpt_i18n?.bn || "",
      ar: p.excerpt_i18n?.ar || "",
      hi: p.excerpt_i18n?.hi || "",
      ur: p.excerpt_i18n?.ur || "",
    },
    content: {
      en: p.content_i18n?.en || "",
      bn: p.content_i18n?.bn || "",
      ar: p.content_i18n?.ar || "",
      hi: p.content_i18n?.hi || "",
      ur: p.content_i18n?.ur || "",
    },
  };
}

export function PostsManager({
  posts,
  media,
  postAction = null,
  editPostId = null,
  onNavigateAction,
  onRefresh,
  onNotify,
}: {
  posts: DbPost[];
  media: DbMediaAsset[];
  postAction?: "create" | "edit" | null;
  editPostId?: string | null;
  onNavigateAction?: (action: "create" | "edit" | null, id?: string) => void;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const initialTarget =
    postAction === "edit" && editPostId
      ? posts.find((p) => p.id === editPostId) || null
      : null;

  const [showForm, setShowForm] = useState(
    () => postAction === "create" || Boolean(initialTarget)
  );
  const [editingId, setEditingId] = useState<string | null>(
    () => initialTarget?.id || null
  );
  const [activeLang, setActiveLang] = useState<AdminLang>("en");
  const [translating, setTranslating] = useState(false);
  const { askConfirm, confirmModal } = useConfirm();
  const [form, setForm] = useState(() => {
    if (initialTarget) return buildPostForm(initialTarget);
    return {
      slug: "",
      category: "Licensing",
      coverImage: "",
      isPublished: true,
      title: emptyLangMap(),
      excerpt: emptyLangMap(),
      content: emptyLangMap(),
    };
  });

  const openNew = () => {
    if (onNavigateAction) {
      onNavigateAction("create");
      return;
    }
    setEditingId(null);
    setActiveLang("en");
    setForm({
      slug: "",
      category: "Licensing",
      coverImage: "",
      isPublished: true,
      title: emptyLangMap(),
      excerpt: emptyLangMap(),
      content: emptyLangMap(),
    });
    setShowForm(true);
  };

  const openEdit = (p: DbPost) => {
    if (onNavigateAction) {
      onNavigateAction("edit", p.id);
      return;
    }
    setEditingId(p.id);
    setActiveLang("en");
    setForm(buildPostForm(p));
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    if (onNavigateAction) {
      onNavigateAction(null);
    }
  };

  const handleAutoTranslate = async () => {
    if (!form.title.en.trim()) {
      setActiveLang("en");
      onNotify("Please enter the English Title first before auto-translating.");
      return;
    }
    setTranslating(true);
    try {
      const tr = await runAutoTranslate({
        title: form.title.en,
        excerpt: form.excerpt.en,
        content: form.content.en,
      });
      if (!tr) {
        onNotify("Auto-translate failed.");
        return;
      }
      setForm((prev) => ({
        ...prev,
        title: {
          ...prev.title,
          bn: tr.bn?.title || prev.title.bn,
          ar: tr.ar?.title || prev.title.ar,
          hi: tr.hi?.title || prev.title.hi,
          ur: tr.ur?.title || prev.title.ur,
        },
        excerpt: {
          ...prev.excerpt,
          bn: tr.bn?.excerpt || prev.excerpt.bn,
          ar: tr.ar?.excerpt || prev.excerpt.ar,
          hi: tr.hi?.excerpt || prev.excerpt.hi,
          ur: tr.ur?.excerpt || prev.excerpt.ur,
        },
        content: {
          ...prev.content,
          bn: tr.bn?.content || prev.content.bn,
          ar: tr.ar?.content || prev.content.ar,
          hi: tr.hi?.content || prev.content.hi,
          ur: tr.ur?.content || prev.content.ur,
        },
      }));
      onNotify("Translated into বাংলা, العربية, हिन्दी, and اردو!");
    } catch {
      onNotify("Auto-translate failed.");
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.en.trim() || !form.excerpt.en.trim() || !form.content.en.trim()) {
      setActiveLang("en");
      onNotify("English Title, Excerpt, and Content are required.");
      return;
    }
    const payload = {
      slug: form.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      category: form.category,
      coverImage: form.coverImage,
      isPublished: form.isPublished,
      title: {
        en: form.title.en,
        bn: form.title.bn || form.title.en,
        ar: form.title.ar || form.title.en,
        hi: form.title.hi || form.title.en,
        ur: form.title.ur || form.title.en,
      },
      excerpt: {
        en: form.excerpt.en,
        bn: form.excerpt.bn || form.excerpt.en,
        ar: form.excerpt.ar || form.excerpt.en,
        hi: form.excerpt.hi || form.excerpt.en,
        ur: form.excerpt.ur || form.excerpt.en,
      },
      content: {
        en: form.content.en,
        bn: form.content.bn || form.content.en,
        ar: form.content.ar || form.content.en,
        hi: form.content.hi || form.content.en,
        ur: form.content.ur || form.content.en,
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
      closeForm();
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
      {showForm ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={closeForm}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8F2] bg-white px-3 py-2 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Blog &amp; News</span>
              </button>
              <div>
                <h2 className="text-xl font-extrabold text-[#0B1F4D]">
                  {editingId ? "Edit Article" : "Publish New Article"}
                </h2>
                <p className="text-xs text-slate-500">
                  Write or auto-translate articles across all 5 languages (EN / BN / AR / HI / UR).
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4"
          >
            <div className="flex justify-between items-center border-b border-[#E3E8F2] pb-2">
              <h3 className="text-sm font-bold text-[#0B1F4D]">
                {editingId ? "Edit Article Details" : "Article Details"}
              </h3>
              <button
                type="button"
                onClick={closeForm}
                className="cursor-pointer text-slate-400 hover:text-slate-600"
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
              <CategorySelect2
                value={form.category}
                existingCategories={posts.map((p) => p.category)}
                onChange={(val) => setForm({ ...form, category: val })}
              />
            </div>
          </div>

          <ImagePickerField
            label="Cover Image"
            hint="1200 × 675 px (16:9)"
            value={form.coverImage}
            media={media}
            onChange={(url) => setForm({ ...form, coverImage: url })}
            onMediaUploaded={onRefresh}
          />

          <LangTabsBar
            activeLang={activeLang}
            onSelectLang={setActiveLang}
            onAutoTranslate={handleAutoTranslate}
            translating={translating}
          />

          {(() => {
            const langMeta =
              ADMIN_LANGS.find((l) => l.code === activeLang) || ADMIN_LANGS[0];
            const dir = langMeta.rtl ? "rtl" : "ltr";
            return (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Title ({langMeta.label}) {activeLang === "en" ? "*" : ""}
                  </label>
                  <input
                    dir={dir}
                    value={form.title[activeLang]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        title: { ...form.title, [activeLang]: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Excerpt ({langMeta.label}) {activeLang === "en" ? "*" : ""}
                  </label>
                  <textarea
                    rows={2}
                    dir={dir}
                    value={form.excerpt[activeLang]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        excerpt: {
                          ...form.excerpt,
                          [activeLang]: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Content ({langMeta.label}) {activeLang === "en" ? "*" : ""}
                  </label>
                  <textarea
                    rows={5}
                    dir={dir}
                    value={form.content[activeLang]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        content: {
                          ...form.content,
                          [activeLang]: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            );
          })()}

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
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-[#E3E8F2] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>Save Article</span>
              </button>
            </div>
          </div>
        </form>
        </>
      ) : (
        <>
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
        </>
      )}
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
  const [activeLang, setActiveLang] = useState<AdminLang>("en");
  const [translating, setTranslating] = useState(false);
  const { askConfirm, confirmModal } = useConfirm();
  const [form, setForm] = useState({
    category: "General",
    sortOrder: 1,
    isPublished: true,
    q: emptyLangMap(),
    a: emptyLangMap(),
  });

  const openNew = () => {
    setEditingId(null);
    setActiveLang("en");
    setForm({
      category: "General",
      sortOrder: faqs.length + 1,
      isPublished: true,
      q: emptyLangMap(),
      a: emptyLangMap(),
    });
    setShowForm(true);
  };

  const openEdit = (f: DbFaq) => {
    setEditingId(f.id);
    setActiveLang("en");
    setForm({
      category: f.category,
      sortOrder: f.sort_order,
      isPublished: f.is_published,
      q: {
        en: f.question_i18n?.en || "",
        bn: f.question_i18n?.bn || "",
        ar: f.question_i18n?.ar || "",
        hi: f.question_i18n?.hi || "",
        ur: f.question_i18n?.ur || "",
      },
      a: {
        en: f.answer_i18n?.en || "",
        bn: f.answer_i18n?.bn || "",
        ar: f.answer_i18n?.ar || "",
        hi: f.answer_i18n?.hi || "",
        ur: f.answer_i18n?.ur || "",
      },
    });
    setShowForm(true);
  };

  const handleAutoTranslate = async () => {
    if (!form.q.en.trim()) {
      setActiveLang("en");
      onNotify("Please enter the English Question first before auto-translating.");
      return;
    }
    setTranslating(true);
    try {
      const tr = await runAutoTranslate({
        q: form.q.en,
        a: form.a.en,
      });
      if (!tr) {
        onNotify("Auto-translate failed.");
        return;
      }
      setForm((prev) => ({
        ...prev,
        q: {
          ...prev.q,
          bn: tr.bn?.q || prev.q.bn,
          ar: tr.ar?.q || prev.q.ar,
          hi: tr.hi?.q || prev.q.hi,
          ur: tr.ur?.q || prev.q.ur,
        },
        a: {
          ...prev.a,
          bn: tr.bn?.a || prev.a.bn,
          ar: tr.ar?.a || prev.a.ar,
          hi: tr.hi?.a || prev.a.hi,
          ur: tr.ur?.a || prev.a.ur,
        },
      }));
      onNotify("Translated into বাংলা, العربية, हिन्दी, and اردو!");
    } catch {
      onNotify("Auto-translate failed.");
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.q.en.trim() || !form.a.en.trim()) {
      setActiveLang("en");
      onNotify("English Question and Answer are required.");
      return;
    }
    const payload = {
      category: form.category,
      sortOrder: Number(form.sortOrder),
      isPublished: form.isPublished,
      question: {
        en: form.q.en,
        bn: form.q.bn || form.q.en,
        ar: form.q.ar || form.q.en,
        hi: form.q.hi || form.q.en,
        ur: form.q.ur || form.q.en,
      },
      answer: {
        en: form.a.en,
        bn: form.a.bn || form.a.en,
        ar: form.a.ar || form.a.en,
        hi: form.a.hi || form.a.en,
        ur: form.a.ur || form.a.en,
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
          <LangTabsBar
            activeLang={activeLang}
            onSelectLang={setActiveLang}
            onAutoTranslate={handleAutoTranslate}
            translating={translating}
          />

          {(() => {
            const langMeta =
              ADMIN_LANGS.find((l) => l.code === activeLang) || ADMIN_LANGS[0];
            const dir = langMeta.rtl ? "rtl" : "ltr";
            return (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Question ({langMeta.label}) {activeLang === "en" ? "*" : ""}
                  </label>
                  <input
                    dir={dir}
                    value={form.q[activeLang]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        q: { ...form.q, [activeLang]: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Answer ({langMeta.label}) {activeLang === "en" ? "*" : ""}
                  </label>
                  <textarea
                    rows={3}
                    dir={dir}
                    value={form.a[activeLang]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        a: { ...form.a, [activeLang]: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            );
          })()}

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
  const [activeLang, setActiveLang] = useState<AdminLang>("en");
  const [translating, setTranslating] = useState(false);
  const { askConfirm, confirmModal } = useConfirm();
  const [form, setForm] = useState({
    clientName: "",
    companyOrCountry: "",
    rating: 5,
    quote: emptyLangMap(),
  });

  const openNew = () => {
    setEditingId(null);
    setActiveLang("en");
    setForm({
      clientName: "",
      companyOrCountry: "",
      rating: 5,
      quote: emptyLangMap(),
    });
    setShowForm(true);
  };

  const openEdit = (tItem: DbTestimonial) => {
    setEditingId(tItem.id);
    setActiveLang("en");
    setForm({
      clientName: tItem.client_name,
      companyOrCountry: tItem.company_or_country,
      rating: tItem.rating,
      quote: {
        en: tItem.quote_i18n?.en || "",
        bn: tItem.quote_i18n?.bn || "",
        ar: tItem.quote_i18n?.ar || "",
        hi: tItem.quote_i18n?.hi || "",
        ur: tItem.quote_i18n?.ur || "",
      },
    });
    setShowForm(true);
  };

  const handleAutoTranslate = async () => {
    if (!form.quote.en.trim()) {
      setActiveLang("en");
      onNotify("Please enter the English Review first before auto-translating.");
      return;
    }
    setTranslating(true);
    try {
      const tr = await runAutoTranslate({ quote: form.quote.en });
      if (!tr) {
        onNotify("Auto-translate failed.");
        return;
      }
      setForm((prev) => ({
        ...prev,
        quote: {
          ...prev.quote,
          bn: tr.bn?.quote || prev.quote.bn,
          ar: tr.ar?.quote || prev.quote.ar,
          hi: tr.hi?.quote || prev.quote.hi,
          ur: tr.ur?.quote || prev.quote.ur,
        },
      }));
      onNotify("Translated into বাংলা, العربية, हिन्दी, and اردو!");
    } catch {
      onNotify("Auto-translate failed.");
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.quote.en.trim()) {
      setActiveLang("en");
      onNotify("English Review is required.");
      return;
    }
    const payload = {
      clientName: form.clientName,
      companyOrCountry: form.companyOrCountry,
      rating: Number(form.rating),
      isFeatured: true,
      isPublished: true,
      quote: {
        en: form.quote.en,
        bn: form.quote.bn || form.quote.en,
        ar: form.quote.ar || form.quote.en,
        hi: form.quote.hi || form.quote.en,
        ur: form.quote.ur || form.quote.en,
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

          <LangTabsBar
            activeLang={activeLang}
            onSelectLang={setActiveLang}
            onAutoTranslate={handleAutoTranslate}
            translating={translating}
          />

          {(() => {
            const langMeta =
              ADMIN_LANGS.find((l) => l.code === activeLang) || ADMIN_LANGS[0];
            const dir = langMeta.rtl ? "rtl" : "ltr";
            return (
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Review ({langMeta.label}) {activeLang === "en" ? "*" : ""}
                </label>
                <textarea
                  rows={3}
                  dir={dir}
                  value={form.quote[activeLang]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      quote: { ...form.quote, [activeLang]: e.target.value },
                    })
                  }
                  className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
                />
              </div>
            );
          })()}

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
