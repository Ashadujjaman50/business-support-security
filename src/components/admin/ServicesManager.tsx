"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import type { DbService } from "@/lib/cms";
import { useConfirm } from "./ConfirmModal";

interface Props {
  services: DbService[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM = {
  slug: "",
  numberLabel: "07",
  category: "setup" as "setup" | "tax" | "compliance",
  sortOrder: 7,
  isPublished: true,
  authoritiesText: "MISA, Ministry of Commerce",
  timelineEn: "3–5 Business Days",
  timelineHi: "3–5 कार्यदिवस",
  timelineUr: "3–5 کاروباری دن",
  titleEn: "",
  titleHi: "",
  titleUr: "",
  shortEn: "",
  shortHi: "",
  shortUr: "",
  bulletsEn: "",
  bulletsHi: "",
  bulletsUr: "",
};

export function ServicesManager({ services, onRefresh, onNotify }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const { askConfirm, confirmModal } = useConfirm();

  const openNew = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      numberLabel: String(services.length + 1).padStart(2, "0"),
      sortOrder: services.length + 1,
    });
    setShowForm(true);
  };

  const openEdit = (svc: DbService) => {
    setEditingId(svc.id);
    setForm({
      slug: svc.slug,
      numberLabel: svc.number_label,
      category: svc.category,
      sortOrder: svc.sort_order,
      isPublished: svc.is_published,
      authoritiesText: (svc.authorities || []).join(", "),
      timelineEn: svc.timeline_i18n?.en || "",
      timelineHi: svc.timeline_i18n?.hi || "",
      timelineUr: svc.timeline_i18n?.ur || "",
      titleEn: svc.title_i18n?.en || "",
      titleHi: svc.title_i18n?.hi || "",
      titleUr: svc.title_i18n?.ur || "",
      shortEn: svc.short_desc_i18n?.en || "",
      shortHi: svc.short_desc_i18n?.hi || "",
      shortUr: svc.short_desc_i18n?.ur || "",
      bulletsEn: (svc.bullets_i18n?.en || []).join("\n"),
      bulletsHi: (svc.bullets_i18n?.hi || []).join("\n"),
      bulletsUr: (svc.bullets_i18n?.ur || []).join("\n"),
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      slug: form.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      numberLabel: form.numberLabel,
      category: form.category,
      sortOrder: Number(form.sortOrder),
      isPublished: form.isPublished,
      authorities: form.authoritiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      timeline: {
        en: form.timelineEn || "2–5 Business Days",
        hi: form.timelineHi || form.timelineEn,
        ur: form.timelineUr || form.timelineEn,
      },
      title: {
        en: form.titleEn,
        hi: form.titleHi || form.titleEn,
        ur: form.titleUr || form.titleEn,
      },
      shortDesc: {
        en: form.shortEn,
        hi: form.shortHi || form.shortEn,
        ur: form.shortUr || form.shortEn,
      },
      bullets: {
        en: form.bulletsEn
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        hi: form.bulletsHi
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        ur: form.bulletsUr
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      },
    };

    try {
      const res = await fetch(
        editingId ? `/api/v1/services/${editingId}` : "/api/v1/services",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to save service");
      } else {
        onNotify(editingId ? "Service updated!" : "New service created!");
        setShowForm(false);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const ok = await askConfirm({
      title: "Delete Service",
      message: `Are you sure you want to delete service "${title}"?`,
      confirmLabel: "Delete",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/services/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Service deleted.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      {confirmModal}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            Services Manager (EN / HI / UR)
          </h2>
          <p className="text-xs text-slate-500">
            Add, edit, reorder, or remove consultancy services shown on Home &amp; Services pages.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#A6162E] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-5 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-[#E3E8F2] pb-3">
            <h3 className="text-base font-bold text-[#0B1F4D]">
              {editingId ? "Edit Service" : "Create Service"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Slug *</label>
              <input
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="pro-attestation"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Number</label>
              <input
                value={form.numberLabel}
                onChange={(e) =>
                  setForm({ ...form, numberLabel: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as "setup" | "tax" | "compliance",
                  })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              >
                <option value="setup">Company Setup</option>
                <option value="tax">Tax &amp; VAT</option>
                <option value="compliance">Labor &amp; Portals</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Authorities (comma separated)
              </label>
              <input
                value={form.authoritiesText}
                onChange={(e) =>
                  setForm({ ...form, authoritiesText: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end gap-4">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F4D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) =>
                    setForm({ ...form, isPublished: e.target.checked })
                  }
                />
                <span>Published on website</span>
              </label>
            </div>
          </div>

          {/* Multilingual Title */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Title (English) *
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
                Title (Hindi)
              </label>
              <input
                value={form.titleHi}
                onChange={(e) => setForm({ ...form, titleHi: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Title (Urdu)
              </label>
              <input
                dir="rtl"
                value={form.titleUr}
                onChange={(e) => setForm({ ...form, titleUr: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Multilingual Timeline */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Timeline (EN)
              </label>
              <input
                value={form.timelineEn}
                onChange={(e) =>
                  setForm({ ...form, timelineEn: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Timeline (HI)
              </label>
              <input
                value={form.timelineHi}
                onChange={(e) =>
                  setForm({ ...form, timelineHi: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Timeline (UR)
              </label>
              <input
                dir="rtl"
                value={form.timelineUr}
                onChange={(e) =>
                  setForm({ ...form, timelineUr: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Multilingual Short Desc */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Description (EN) *
              </label>
              <textarea
                rows={3}
                required
                value={form.shortEn}
                onChange={(e) => setForm({ ...form, shortEn: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Description (HI)
              </label>
              <textarea
                rows={3}
                value={form.shortHi}
                onChange={(e) => setForm({ ...form, shortHi: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Description (UR)
              </label>
              <textarea
                rows={3}
                dir="rtl"
                value={form.shortUr}
                onChange={(e) => setForm({ ...form, shortUr: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Bullets */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Key Points EN (one per line)
              </label>
              <textarea
                rows={3}
                value={form.bulletsEn}
                onChange={(e) =>
                  setForm({ ...form, bulletsEn: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Key Points HI (one per line)
              </label>
              <textarea
                rows={3}
                value={form.bulletsHi}
                onChange={(e) =>
                  setForm({ ...form, bulletsHi: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Key Points UR (one per line)
              </label>
              <textarea
                rows={3}
                dir="rtl"
                value={form.bulletsUr}
                onChange={(e) =>
                  setForm({ ...form, bulletsUr: e.target.value })
                }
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
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>{saving ? "Saving..." : "Save Service"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {services.map((svc) => (
          <div
            key={svc.id}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-[#F6F8FB] px-2.5 py-1 text-xs font-bold text-[#0B1F4D]">
                  {svc.number_label} · {svc.category.toUpperCase()}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    svc.is_published
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {svc.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold text-[#0B1F4D]">
                {svc.title_i18n?.en}
              </h3>
              <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                {svc.short_desc_i18n?.en}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-[#E3E8F2] pt-3">
              <span className="text-xs text-slate-500">
                /{svc.slug} · {svc.timeline_i18n?.en}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(svc)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#E3E8F2] px-2.5 py-1.5 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(svc.id, svc.title_i18n?.en || svc.slug)}
                  className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
