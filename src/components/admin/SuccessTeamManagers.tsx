"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Check, X, Trophy, Users } from "lucide-react";
import type {
  DbMediaAsset,
  DbSuccessStory,
  DbTeamMember,
  SuccessStoryMetric,
} from "@/lib/cms";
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

const TEAM_DEPARTMENTS = [
  "Leadership",
  "Business Setup",
  "Tax & ZATCA",
  "PRO & Government Relations",
  "Legal & Translation",
  "Advisory & Operations",
];

export function SuccessStoriesManager({
  stories,
  media,
  onRefresh,
  onNotify,
}: {
  stories: DbSuccessStory[];
  media: DbMediaAsset[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeLang, setActiveLang] = useState<AdminLang>("en");
  const [translating, setTranslating] = useState(false);
  const { askConfirm, confirmModal } = useConfirm();

  const [form, setForm] = useState({
    slug: "",
    clientName: "",
    companyName: "",
    sector: "Business Setup",
    location: "Riyadh, KSA",
    coverImage: "",
    timeline: "14 Days",
    sortOrder: 0,
    isFeatured: true,
    isPublished: true,
    title: emptyLangMap(),
    challenge: emptyLangMap(),
    solution: emptyLangMap(),
    outcome: emptyLangMap(),
    metrics: [{ label: "Timeline", value: "14 Days" }] as SuccessStoryMetric[],
  });

  const openNew = () => {
    setEditingId(null);
    setActiveLang("en");
    setForm({
      slug: "",
      clientName: "",
      companyName: "",
      sector: "Business Setup",
      location: "Riyadh, KSA",
      coverImage: "",
      timeline: "14 Days",
      sortOrder: stories.length + 1,
      isFeatured: true,
      isPublished: true,
      title: emptyLangMap(),
      challenge: emptyLangMap(),
      solution: emptyLangMap(),
      outcome: emptyLangMap(),
      metrics: [{ label: "Timeline", value: "14 Days" }],
    });
    setShowForm(true);
  };

  const openEdit = (s: DbSuccessStory) => {
    setEditingId(s.id);
    setActiveLang("en");
    setForm({
      slug: s.slug,
      clientName: s.client_name,
      companyName: s.company_name || "",
      sector: s.sector || "Business Setup",
      location: s.location || "Riyadh, KSA",
      coverImage: s.cover_image || "",
      timeline: s.timeline || "",
      sortOrder: s.sort_order ?? 0,
      isFeatured: s.is_featured,
      isPublished: s.is_published,
      title: {
        en: s.title_i18n?.en || "",
        bn: s.title_i18n?.bn || "",
        ar: s.title_i18n?.ar || "",
        hi: s.title_i18n?.hi || "",
        ur: s.title_i18n?.ur || "",
      },
      challenge: {
        en: s.challenge_i18n?.en || "",
        bn: s.challenge_i18n?.bn || "",
        ar: s.challenge_i18n?.ar || "",
        hi: s.challenge_i18n?.hi || "",
        ur: s.challenge_i18n?.ur || "",
      },
      solution: {
        en: s.solution_i18n?.en || "",
        bn: s.solution_i18n?.bn || "",
        ar: s.solution_i18n?.ar || "",
        hi: s.solution_i18n?.hi || "",
        ur: s.solution_i18n?.ur || "",
      },
      outcome: {
        en: s.outcome_i18n?.en || "",
        bn: s.outcome_i18n?.bn || "",
        ar: s.outcome_i18n?.ar || "",
        hi: s.outcome_i18n?.hi || "",
        ur: s.outcome_i18n?.ur || "",
      },
      metrics:
        Array.isArray(s.metrics_json) && s.metrics_json.length > 0
          ? s.metrics_json
          : [{ label: "Timeline", value: s.timeline || "14 Days" }],
    });
    setShowForm(true);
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
        challenge: form.challenge.en,
        solution: form.solution.en,
        outcome: form.outcome.en,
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
        challenge: {
          ...prev.challenge,
          bn: tr.bn?.challenge || prev.challenge.bn,
          ar: tr.ar?.challenge || prev.challenge.ar,
          hi: tr.hi?.challenge || prev.challenge.hi,
          ur: tr.ur?.challenge || prev.challenge.ur,
        },
        solution: {
          ...prev.solution,
          bn: tr.bn?.solution || prev.solution.bn,
          ar: tr.ar?.solution || prev.solution.ar,
          hi: tr.hi?.solution || prev.solution.hi,
          ur: tr.ur?.solution || prev.solution.ur,
        },
        outcome: {
          ...prev.outcome,
          bn: tr.bn?.outcome || prev.outcome.bn,
          ar: tr.ar?.outcome || prev.outcome.ar,
          hi: tr.hi?.outcome || prev.outcome.hi,
          ur: tr.ur?.outcome || prev.outcome.ur,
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
    if (!form.title.en.trim() || !form.clientName.trim()) {
      setActiveLang("en");
      onNotify("Client Name and English Title are required.");
      return;
    }

    const cleanMetrics = form.metrics.filter(
      (m) => m.label.trim() && m.value.trim()
    );

    const payload = {
      slug: (form.slug || form.title.en)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-+|-+$/g, ""),
      clientName: form.clientName.trim(),
      companyName: form.companyName.trim(),
      sector: form.sector.trim() || "Business Setup",
      location: form.location.trim() || "Riyadh, KSA",
      coverImage: form.coverImage,
      timeline: form.timeline.trim(),
      sortOrder: Number(form.sortOrder) || 0,
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
      title: {
        en: form.title.en,
        bn: form.title.bn || form.title.en,
        ar: form.title.ar || form.title.en,
        hi: form.title.hi || form.title.en,
        ur: form.title.ur || form.title.en,
      },
      challenge: {
        en: form.challenge.en,
        bn: form.challenge.bn || form.challenge.en,
        ar: form.challenge.ar || form.challenge.en,
        hi: form.challenge.hi || form.challenge.en,
        ur: form.challenge.ur || form.challenge.en,
      },
      solution: {
        en: form.solution.en,
        bn: form.solution.bn || form.solution.en,
        ar: form.solution.ar || form.solution.en,
        hi: form.solution.hi || form.solution.en,
        ur: form.solution.ur || form.solution.en,
      },
      outcome: {
        en: form.outcome.en,
        bn: form.outcome.bn || form.outcome.en,
        ar: form.outcome.ar || form.outcome.en,
        hi: form.outcome.hi || form.outcome.en,
        ur: form.outcome.ur || form.outcome.en,
      },
      metrics: cleanMetrics,
    };

    const res = await fetch(
      editingId ? `/api/v1/success-stories/${editingId}` : "/api/v1/success-stories",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed to save success story");
    } else {
      onNotify(editingId ? "Success story updated!" : "Success story added!");
      setShowForm(false);
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await askConfirm({
      title: "Delete Success Story",
      message: "Are you sure you want to delete this client success story?",
      confirmLabel: "Delete",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/success-stories/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Success story deleted.");
      await onRefresh();
    }
  };

  const activeLangMeta =
    ADMIN_LANGS.find((l) => l.code === activeLang) || ADMIN_LANGS[0];

  return (
    <div className="space-y-5">
      {confirmModal}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            Client Success Stories ({stories.length})
          </h2>
          <p className="text-xs text-slate-500">
            Manage case studies displayed on the /success-story page and Header menu.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A6162E] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Success Story</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4"
        >
          <div className="flex justify-between items-center border-b border-[#E3E8F2] pb-2">
            <h3 className="text-sm font-bold text-[#0B1F4D]">
              {editingId ? "Edit Success Story" : "New Success Story"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Slug *</label>
              <input
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="misa-license-14-days"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Client Name *</label>
              <input
                required
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                placeholder="Tariq Al-Mansoor"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Company Name</label>
              <input
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="Al-Mansoor Engineering"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Sector</label>
              <input
                value={form.sector}
                onChange={(e) => setForm({ ...form, sector: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Timeline</label>
              <input
                value={form.timeline}
                onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                placeholder="14 Days"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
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

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#0B1F4D]">
                Key Result Metrics (up to 4)
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    metrics: [...prev.metrics, { label: "", value: "" }],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-md border border-[#D8E0EE] px-2.5 py-1 text-[11px] font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Add Metric</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {form.metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1.5 rounded-lg border border-[#E3E8F2] bg-slate-50 p-2"
                >
                  <input
                    value={m.value}
                    onChange={(e) => {
                      const next = [...form.metrics];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setForm({ ...form, metrics: next });
                    }}
                    placeholder="14 Days"
                    className="w-20 rounded border border-[#D8E0EE] bg-white px-2 py-1 text-xs font-bold"
                  />
                  <input
                    value={m.label}
                    onChange={(e) => {
                      const next = [...form.metrics];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setForm({ ...form, metrics: next });
                    }}
                    placeholder="License Timeline"
                    className="min-w-0 flex-1 rounded border border-[#D8E0EE] bg-white px-2 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        metrics: prev.metrics.filter((_, i) => i !== idx),
                      }))
                    }
                    className="text-rose-500 hover:text-rose-700 cursor-pointer p-1"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <LangTabsBar
            activeLang={activeLang}
            onSelectLang={setActiveLang}
            onAutoTranslate={handleAutoTranslate}
            translating={translating}
          />

          <div dir={activeLangMeta.rtl ? "rtl" : "ltr"} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Headline ({activeLangMeta.label}) {activeLang === "en" ? "*" : ""}
              </label>
              <input
                required={activeLang === "en"}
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
                Client Challenge ({activeLangMeta.label})
              </label>
              <textarea
                rows={2}
                value={form.challenge[activeLang]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    challenge: { ...form.challenge, [activeLang]: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Our Solution ({activeLangMeta.label})
              </label>
              <textarea
                rows={2}
                value={form.solution[activeLang]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    solution: { ...form.solution, [activeLang]: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Final Outcome ({activeLangMeta.label})
              </label>
              <textarea
                rows={2}
                value={form.outcome[activeLang]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    outcome: { ...form.outcome, [activeLang]: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E3E8F2]">
            <div className="flex items-center gap-5">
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
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                />
                <span>Featured</span>
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-[#E3E8F2] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save Success Story</span>
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {stories.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-bold text-[#C81E3A]">
                  <Trophy className="h-3 w-3" />
                  <span>{s.sector}</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    s.is_published
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {s.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <h3 className="text-sm font-extrabold text-[#0B1F4D]">
                {s.title_i18n?.en}
              </h3>
              <p className="text-xs text-slate-500">
                {s.company_name ? `${s.company_name} · ` : ""}
                {s.client_name} · {s.location}
                {s.timeline ? ` · ${s.timeline}` : ""}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E3E8F2]">
              <button
                type="button"
                onClick={() => openEdit(s)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E3E8F2] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(s.id)}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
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

export function OurTeamManager({
  members,
  media,
  onRefresh,
  onNotify,
}: {
  members: DbTeamMember[];
  media: DbMediaAsset[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeLang, setActiveLang] = useState<AdminLang>("en");
  const [translating, setTranslating] = useState(false);
  const { askConfirm, confirmModal } = useConfirm();

  const [form, setForm] = useState({
    name: "",
    department: "Leadership",
    photoUrl: "",
    email: "",
    phone: "",
    linkedinUrl: "",
    sortOrder: 0,
    isFeatured: true,
    isPublished: true,
    role: emptyLangMap(),
    bio: emptyLangMap(),
  });

  const openNew = () => {
    setEditingId(null);
    setActiveLang("en");
    setForm({
      name: "",
      department: "Leadership",
      photoUrl: "",
      email: "",
      phone: "",
      linkedinUrl: "",
      sortOrder: members.length + 1,
      isFeatured: true,
      isPublished: true,
      role: emptyLangMap(),
      bio: emptyLangMap(),
    });
    setShowForm(true);
  };

  const openEdit = (m: DbTeamMember) => {
    setEditingId(m.id);
    setActiveLang("en");
    setForm({
      name: m.name,
      department: m.department || "Leadership",
      photoUrl: m.photo_url || "",
      email: m.email || "",
      phone: m.phone || "",
      linkedinUrl: m.linkedin_url || "",
      sortOrder: m.sort_order ?? 0,
      isFeatured: m.is_featured,
      isPublished: m.is_published,
      role: {
        en: m.role_i18n?.en || "",
        bn: m.role_i18n?.bn || "",
        ar: m.role_i18n?.ar || "",
        hi: m.role_i18n?.hi || "",
        ur: m.role_i18n?.ur || "",
      },
      bio: {
        en: m.bio_i18n?.en || "",
        bn: m.bio_i18n?.bn || "",
        ar: m.bio_i18n?.ar || "",
        hi: m.bio_i18n?.hi || "",
        ur: m.bio_i18n?.ur || "",
      },
    });
    setShowForm(true);
  };

  const handleAutoTranslate = async () => {
    if (!form.role.en.trim()) {
      setActiveLang("en");
      onNotify("Please enter the English Role / Title first.");
      return;
    }
    setTranslating(true);
    try {
      const tr = await runAutoTranslate({
        role: form.role.en,
      });
      if (!tr) {
        onNotify("Auto-translate failed.");
        return;
      }
      setForm((prev) => ({
        ...prev,
        role: {
          ...prev.role,
          bn: tr.bn?.role || prev.role.bn,
          ar: tr.ar?.role || prev.role.ar,
          hi: tr.hi?.role || prev.role.hi,
          ur: tr.ur?.role || prev.role.ur,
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
    if (!form.name.trim() || !form.role.en.trim()) {
      setActiveLang("en");
      onNotify("Member Name and English Role are required.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      department: form.department,
      photoUrl: form.photoUrl,
      email: form.email.trim(),
      phone: form.phone.trim(),
      linkedinUrl: form.linkedinUrl.trim(),
      sortOrder: Number(form.sortOrder) || 0,
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
      role: {
        en: form.role.en,
        bn: form.role.bn || form.role.en,
        ar: form.role.ar || form.role.en,
        hi: form.role.hi || form.role.en,
        ur: form.role.ur || form.role.en,
      },
      bio: {
        en: form.bio.en,
        bn: form.bio.bn || form.bio.en,
        ar: form.bio.ar || form.bio.en,
        hi: form.bio.hi || form.bio.en,
        ur: form.bio.ur || form.bio.en,
      },
    };

    const res = await fetch(
      editingId ? `/api/v1/team/${editingId}` : "/api/v1/team",
      {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Failed to save team member");
    } else {
      onNotify(editingId ? "Team member updated!" : "Team member added!");
      setShowForm(false);
      await onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await askConfirm({
      title: "Remove Team Member",
      message: "Are you sure you want to remove this member from Our Team?",
      confirmLabel: "Remove",
    });
    if (!ok) return;
    const res = await fetch(`/api/v1/team/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Team member removed.");
      await onRefresh();
    }
  };

  const activeLangMeta =
    ADMIN_LANGS.find((l) => l.code === activeLang) || ADMIN_LANGS[0];

  return (
    <div className="space-y-5">
      {confirmModal}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            Our Team Members ({members.length})
          </h2>
          <p className="text-xs text-slate-500">
            Manage leadership, consultants, tax specialists &amp; PRO officers shown on About Us and /our-team.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A6162E] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Team Member</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4"
        >
          <div className="flex justify-between items-center border-b border-[#E3E8F2] pb-2">
            <h3 className="text-sm font-bold text-[#0B1F4D]">
              {editingId ? "Edit Team Member" : "Add Team Member"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Md. Ashadujjaman"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Company Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="member@bsandsecurity.com"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm bg-white"
              >
                {TEAM_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <ImagePickerField
            label="Profile Photo"
            hint="512 × 512 px or 4:3"
            value={form.photoUrl}
            media={media}
            onChange={(url) => setForm({ ...form, photoUrl: url })}
            onMediaUploaded={onRefresh}
          />

          <LangTabsBar
            activeLang={activeLang}
            onSelectLang={setActiveLang}
            onAutoTranslate={handleAutoTranslate}
            translating={translating}
          />

          <div dir={activeLangMeta.rtl ? "rtl" : "ltr"} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Role / Designation ({activeLangMeta.label}){" "}
                {activeLang === "en" ? "*" : ""}
              </label>
              <input
                required={activeLang === "en"}
                value={form.role[activeLang]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    role: { ...form.role, [activeLang]: e.target.value },
                  })
                }
                placeholder="Managing Director & Lead Business Consultant"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E3E8F2]">
            <div className="flex items-center gap-5">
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
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                />
                <span>Featured</span>
              </label>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-[#E3E8F2] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save Member</span>
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-[#E3E8F2] bg-white p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="flex items-start gap-3.5">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E3E8F2] bg-slate-100 flex items-center justify-center">
                {m.photo_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={m.photo_url}
                    alt={m.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Users className="h-6 w-6 text-slate-400" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="rounded bg-[#F6F8FB] px-2 py-0.5 text-[10px] font-bold text-[#0B1F4D]">
                    {m.department}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      m.is_published
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {m.is_published ? "Published" : "Hidden"}
                  </span>
                </div>
                <h3 className="truncate text-sm font-extrabold text-[#0B1F4D]">
                  {m.name}
                </h3>
                <p className="text-xs font-medium text-[#C81E3A] line-clamp-1">
                  {m.role_i18n?.en}
                </p>
                {m.email && (
                  <p className="truncate text-[11px] text-slate-500">
                    {m.email}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E3E8F2]">
              <button
                type="button"
                onClick={() => openEdit(m)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E3E8F2] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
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
