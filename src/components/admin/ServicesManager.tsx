"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Check, X, ArrowLeft } from "lucide-react";
import type { DbService } from "@/lib/cms";
import { useConfirm } from "./ConfirmModal";
import { ADMIN_LANGS, AdminLang, LangTabsBar } from "./LangTabsBar";

interface Props {
  services: DbService[];
  serviceAction?: "create" | "edit" | null;
  editServiceId?: string | null;
  onNavigateAction?: (action: "create" | "edit" | null, id?: string) => void;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

type LangMap = Record<AdminLang, string>;

const emptyLangMap = (enDefault = ""): LangMap => ({
  en: enDefault,
  bn: "",
  ar: "",
  hi: "",
  ur: "",
});

const EMPTY_FORM = {
  slug: "",
  numberLabel: "07",
  category: "setup" as "setup" | "tax" | "compliance",
  sortOrder: 7,
  isPublished: true,
  authoritiesText: "MISA, Ministry of Commerce",
  timeline: emptyLangMap("3–5 Business Days"),
  title: emptyLangMap(""),
  shortDesc: emptyLangMap(""),
  bullets: emptyLangMap(""),
};

function buildFormFromService(svc: DbService) {
  return {
    slug: svc.slug,
    numberLabel: svc.number_label,
    category: svc.category,
    sortOrder: svc.sort_order,
    isPublished: svc.is_published,
    authoritiesText: (svc.authorities || []).join(", "),
    timeline: {
      en: svc.timeline_i18n?.en || "",
      bn: svc.timeline_i18n?.bn || "",
      ar: svc.timeline_i18n?.ar || "",
      hi: svc.timeline_i18n?.hi || "",
      ur: svc.timeline_i18n?.ur || "",
    },
    title: {
      en: svc.title_i18n?.en || "",
      bn: svc.title_i18n?.bn || "",
      ar: svc.title_i18n?.ar || "",
      hi: svc.title_i18n?.hi || "",
      ur: svc.title_i18n?.ur || "",
    },
    shortDesc: {
      en: svc.short_desc_i18n?.en || "",
      bn: svc.short_desc_i18n?.bn || "",
      ar: svc.short_desc_i18n?.ar || "",
      hi: svc.short_desc_i18n?.hi || "",
      ur: svc.short_desc_i18n?.ur || "",
    },
    bullets: {
      en: (svc.bullets_i18n?.en || []).join("\n"),
      bn: (svc.bullets_i18n?.bn || []).join("\n"),
      ar: (svc.bullets_i18n?.ar || []).join("\n"),
      hi: (svc.bullets_i18n?.hi || []).join("\n"),
      ur: (svc.bullets_i18n?.ur || []).join("\n"),
    },
  };
}

export function ServicesManager({
  services,
  serviceAction = null,
  editServiceId = null,
  onNavigateAction,
  onRefresh,
  onNotify,
}: Props) {
  const initialTarget =
    serviceAction === "edit" && editServiceId
      ? services.find((s) => s.id === editServiceId) || null
      : null;

  const [editingId, setEditingId] = useState<string | null>(
    () => initialTarget?.id || null
  );
  const [showForm, setShowForm] = useState<boolean>(
    () => serviceAction === "create" || Boolean(initialTarget)
  );
  const [form, setForm] = useState(() => {
    if (initialTarget) return buildFormFromService(initialTarget);
    return {
      ...EMPTY_FORM,
      timeline: emptyLangMap("3–5 Business Days"),
      title: emptyLangMap(""),
      shortDesc: emptyLangMap(""),
      bullets: emptyLangMap(""),
      numberLabel: String(services.length + 1).padStart(2, "0"),
      sortOrder: services.length + 1,
    };
  });
  const [activeLang, setActiveLang] = useState<AdminLang>("en");
  const [translating, setTranslating] = useState(false);
  const [saving, setSaving] = useState(false);
  const { askConfirm, confirmModal } = useConfirm();

  const openNew = () => {
    if (onNavigateAction) {
      onNavigateAction("create");
      return;
    }
    setEditingId(null);
    setActiveLang("en");
    setForm({
      ...EMPTY_FORM,
      timeline: emptyLangMap("3–5 Business Days"),
      title: emptyLangMap(""),
      shortDesc: emptyLangMap(""),
      bullets: emptyLangMap(""),
      numberLabel: String(services.length + 1).padStart(2, "0"),
      sortOrder: services.length + 1,
    });
    setShowForm(true);
  };

  const openEdit = (svc: DbService) => {
    if (onNavigateAction) {
      onNavigateAction("edit", svc.id);
      return;
    }
    setEditingId(svc.id);
    setActiveLang("en");
    setForm(buildFormFromService(svc));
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
      const res = await fetch("/api/v1/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: {
            title: form.title.en,
            timeline: form.timeline.en,
            shortDesc: form.shortDesc.en,
            bullets: form.bullets.en,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Auto-translate failed.");
        return;
      }
      const tr = data.translations || {};
      setForm((prev) => ({
        ...prev,
        title: {
          ...prev.title,
          bn: tr.bn?.title || prev.title.bn,
          ar: tr.ar?.title || prev.title.ar,
          hi: tr.hi?.title || prev.title.hi,
          ur: tr.ur?.title || prev.title.ur,
        },
        timeline: {
          ...prev.timeline,
          bn: tr.bn?.timeline || prev.timeline.bn,
          ar: tr.ar?.timeline || prev.timeline.ar,
          hi: tr.hi?.timeline || prev.timeline.hi,
          ur: tr.ur?.timeline || prev.timeline.ur,
        },
        shortDesc: {
          ...prev.shortDesc,
          bn: tr.bn?.shortDesc || prev.shortDesc.bn,
          ar: tr.ar?.shortDesc || prev.shortDesc.ar,
          hi: tr.hi?.shortDesc || prev.shortDesc.hi,
          ur: tr.ur?.shortDesc || prev.shortDesc.ur,
        },
        bullets: {
          ...prev.bullets,
          bn: tr.bn?.bullets || prev.bullets.bn,
          ar: tr.ar?.bullets || prev.bullets.ar,
          hi: tr.hi?.bullets || prev.bullets.hi,
          ur: tr.ur?.bullets || prev.bullets.ur,
        },
      }));
      onNotify("Translated into বাংলা, العربية, हिन्दी, and اردو! Review tabs and click Save.");
    } catch {
      onNotify("Auto-translate failed.");
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.en.trim() || !form.shortDesc.en.trim()) {
      setActiveLang("en");
      onNotify("English Title and Description are required.");
      return;
    }
    setSaving(true);
    const toLines = (val: string) =>
      val
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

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
        en: form.timeline.en || "2–5 Business Days",
        bn: form.timeline.bn || form.timeline.en,
        ar: form.timeline.ar || form.timeline.en,
        hi: form.timeline.hi || form.timeline.en,
        ur: form.timeline.ur || form.timeline.en,
      },
      title: {
        en: form.title.en,
        bn: form.title.bn || form.title.en,
        ar: form.title.ar || form.title.en,
        hi: form.title.hi || form.title.en,
        ur: form.title.ur || form.title.en,
      },
      shortDesc: {
        en: form.shortDesc.en,
        bn: form.shortDesc.bn || form.shortDesc.en,
        ar: form.shortDesc.ar || form.shortDesc.en,
        hi: form.shortDesc.hi || form.shortDesc.en,
        ur: form.shortDesc.ur || form.shortDesc.en,
      },
      bullets: {
        en: toLines(form.bullets.en),
        bn: toLines(form.bullets.bn),
        ar: toLines(form.bullets.ar),
        hi: toLines(form.bullets.hi),
        ur: toLines(form.bullets.ur),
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
        closeForm();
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
                <span>Back to Services</span>
              </button>
              <div>
                <h2 className="text-xl font-extrabold text-[#0B1F4D]">
                  {editingId ? "Edit Service" : "Add New Service"}
                </h2>
                <p className="text-xs text-slate-500">
                  Manage service details across all 5 languages (EN / BN / AR / HI / UR).
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-5 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-[#E3E8F2] pb-3">
              <h3 className="text-base font-bold text-[#0B1F4D]">
                {editingId ? "Edit Service Details" : "Create Service"}
              </h3>
              <button
                type="button"
                onClick={closeForm}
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

          {/* 5-Language Tabs & Auto-Translate */}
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
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                      Timeline ({langMeta.label})
                    </label>
                    <input
                      dir={dir}
                      value={form.timeline[activeLang]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          timeline: {
                            ...form.timeline,
                            [activeLang]: e.target.value,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Description ({langMeta.label}){" "}
                    {activeLang === "en" ? "*" : ""}
                  </label>
                  <textarea
                    rows={3}
                    dir={dir}
                    value={form.shortDesc[activeLang]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        shortDesc: {
                          ...form.shortDesc,
                          [activeLang]: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Key Points — {langMeta.label} (one per line)
                  </label>
                  <textarea
                    rows={4}
                    dir={dir}
                    value={form.bullets[activeLang]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        bullets: {
                          ...form.bullets,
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

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={closeForm}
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
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-[#0B1F4D]">
                Services Manager ({services.length})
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
        </>
      )}
    </div>
  );
}
