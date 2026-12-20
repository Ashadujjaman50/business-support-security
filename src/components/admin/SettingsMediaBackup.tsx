"use client";

import React, { useState } from "react";
import { Upload, Copy, Trash2, Save, Download, RotateCcw } from "lucide-react";
import type { AllSiteSettings, DbMediaAsset } from "@/lib/cms";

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
  const [altText, setAltText] = useState("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altText", altText || file.name);
      fd.append("folder", "banners");
      const res = await fetch("/api/v1/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Upload failed");
      } else {
        setAltText("");
        onNotify("Image uploaded! Copy its URL to use in banners or pages.");
        await onRefresh();
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this media entry?")) return;
    await fetch(`/api/v1/media/${id}`, { method: "DELETE" });
    onNotify("Media deleted.");
    await onRefresh();
  };

  return (
    <div className="space-y-5">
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
            onChange={handleUpload}
            className="hidden"
            disabled={uploading}
          />
        </label>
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
              <p className="text-xs font-bold text-[#0B1F4D] truncate">
                {m.filename}
              </p>
              <p className="text-[11px] text-slate-500 truncate" dir="ltr">
                {m.url}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-[#E3E8F2]">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(m.url);
                    onNotify(`Copied URL: ${m.url}`);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-[#E3E8F2] px-2.5 py-1 text-xs font-semibold text-[#0B1F4D] cursor-pointer"
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy URL</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(m.id)}
                  className="rounded-md border border-rose-200 p-1.5 text-rose-600 cursor-pointer"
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

export function SettingsManager({
  initialSettings,
  onRefresh,
  onNotify,
}: {
  initialSettings: AllSiteSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [settings, setSettings] = useState<AllSiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);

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
        onNotify("Site settings & marketing pixels saved!");
        await onRefresh();
      } else {
        onNotify("Failed to save settings.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            Site Content, Banners, SEO &amp; Marketing Tags
          </h2>
          <p className="text-xs text-slate-500">
            Update contact info, hero banners, GA4, GTM, Meta Pixel, Search Console, and Live Chat without coding.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#A6162E] cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving..." : "Save All Settings"}</span>
        </button>
      </div>

      {/* Contact & Office */}
      <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4">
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
      </div>

      {/* Banners & Images */}
      <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4">
        <h3 className="text-sm font-bold text-[#0B1F4D] border-b border-[#E3E8F2] pb-2">
          Homepage Banners &amp; Visuals
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold mb-1">
              Hero Background Image URL
            </label>
            <input
              dir="ltr"
              value={settings.appearance.heroImage}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  appearance: {
                    ...settings.appearance,
                    heroImage: e.target.value,
                  },
                })
              }
              className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Advisory Office Image URL
            </label>
            <input
              dir="ltr"
              value={settings.appearance.advisoryImage}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  appearance: {
                    ...settings.appearance,
                    advisoryImage: e.target.value,
                  },
                })
              }
              className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Logo Image URL
            </label>
            <input
              dir="ltr"
              value={settings.appearance.logoUrl}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  appearance: {
                    ...settings.appearance,
                    logoUrl: e.target.value,
                  },
                })
              }
              className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* SEO & Digital Marketing Pixels */}
      <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4">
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
      </div>

      {/* Live Chat & WhatsApp Settings */}
      <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4">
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
      </div>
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
