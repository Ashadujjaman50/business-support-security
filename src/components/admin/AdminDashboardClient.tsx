"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Inbox,
  CalendarClock,
  Briefcase,
  FileText,
  Newspaper,
  HelpCircle,
  MessageSquareQuote,
  ImageIcon,
  Settings,
  DatabaseBackup,
  LogOut,
  ExternalLink,
} from "lucide-react";
import type {
  AllSiteSettings,
  DbAppointment,
  DbFaq,
  DbLead,
  DbMediaAsset,
  DbPage,
  DbPost,
  DbService,
  DbTestimonial,
} from "@/lib/cms";
import type { AdminSession } from "@/lib/auth";
import { ServicesManager } from "./ServicesManager";
import {
  LeadsManager,
  AppointmentsManager,
} from "./LeadsAppointmentsManagers";
import {
  PagesManager,
  PostsManager,
  FaqsManager,
  TestimonialsManager,
} from "./ContentManagers";
import {
  MediaManager,
  SettingsManager,
  BackupManager,
} from "./SettingsMediaBackup";

type TabId =
  | "overview"
  | "leads"
  | "appointments"
  | "services"
  | "pages"
  | "posts"
  | "faqs"
  | "testimonials"
  | "media"
  | "settings"
  | "backup";

interface Props {
  user: AdminSession;
  dbMode: string;
}

export function AdminDashboardClient({ user, dbMode }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const [services, setServices] = useState<DbService[]>([]);
  const [pages, setPages] = useState<DbPage[]>([]);
  const [posts, setPosts] = useState<DbPost[]>([]);
  const [faqs, setFaqs] = useState<DbFaq[]>([]);
  const [testimonials, setTestimonials] = useState<DbTestimonial[]>([]);
  const [leads, setLeads] = useState<DbLead[]>([]);
  const [appointments, setAppointments] = useState<DbAppointment[]>([]);
  const [media, setMedia] = useState<DbMediaAsset[]>([]);
  const [settings, setSettings] = useState<AllSiteSettings | null>(null);

  const notify = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 4000);
  };

  const loadAll = useCallback(async () => {
    try {
      const [
        svcRes,
        pageRes,
        postRes,
        faqRes,
        testRes,
        leadRes,
        apptRes,
        mediaRes,
        setRes,
      ] = await Promise.all([
        fetch("/api/v1/services?all=1"),
        fetch("/api/v1/pages?all=1"),
        fetch("/api/v1/posts?all=1"),
        fetch("/api/v1/faqs?all=1"),
        fetch("/api/v1/testimonials?all=1"),
        fetch("/api/v1/leads"),
        fetch("/api/v1/appointments"),
        fetch("/api/v1/media"),
        fetch("/api/v1/settings"),
      ]);

      const [
        svcData,
        pageData,
        postData,
        faqData,
        testData,
        leadData,
        apptData,
        mediaData,
        setData,
      ] = await Promise.all([
        svcRes.json(),
        pageRes.json(),
        postRes.json(),
        faqRes.json(),
        testRes.json(),
        leadRes.json(),
        apptRes.json(),
        mediaRes.json(),
        setRes.json(),
      ]);

      setServices(svcData.services || []);
      setPages(pageData.pages || []);
      setPosts(postData.posts || []);
      setFaqs(faqData.faqs || []);
      setTestimonials(testData.testimonials || []);
      setLeads(leadData.leads || []);
      setAppointments(apptData.appointments || []);
      setMedia(mediaData.media || []);
      setSettings(setData.settings || null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await loadAll();
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "leads", label: "Leads & Inquiries", icon: Inbox, badge: leads.filter((l) => l.status === "NEW").length },
    { id: "appointments", label: "Appointments", icon: CalendarClock, badge: appointments.filter((a) => a.status === "PENDING").length },
    { id: "services", label: "Services", icon: Briefcase },
    { id: "pages", label: "Landing Pages", icon: FileText },
    { id: "posts", label: "Blog & News", icon: Newspaper },
    { id: "faqs", label: "FAQs", icon: HelpCircle },
    { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
    { id: "media", label: "Media & Banners", icon: ImageIcon },
    { id: "settings", label: "Settings & Pixels", icon: Settings },
    { id: "backup", label: "Backup & Restore", icon: DatabaseBackup },
  ];

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#F6F8FB]" dir="ltr">
      {/* Admin Top Bar */}
      <div className="border-b border-[#E3E8F2] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-lg font-extrabold text-[#0B1F4D]">
              BS Security — Admin CMS Dashboard
            </h1>
            <p className="text-xs text-slate-500">
              Signed in as <strong>{user.email}</strong> ({user.role}) · DB:{" "}
              <span className="font-semibold text-emerald-700">{dbMode}</span>
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8F2] px-3.5 py-2 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {notice && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
            {notice}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 rounded-2xl border border-[#E3E8F2] bg-white p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0B1F4D] text-white"
                      : "text-[#0D1B36] hover:bg-[#F6F8FB]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        active
                          ? "bg-[#C81E3A] text-white"
                          : "bg-[#FDF2F4] text-[#C81E3A]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Main Content Panel */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="rounded-2xl border border-[#E3E8F2] bg-white p-12 text-center text-sm text-slate-500">
                Loading CMS workspace...
              </div>
            ) : (
              <>
                {tab === "overview" && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      {[
                        { label: "Total Leads", val: leads.length, target: "leads" as TabId },
                        { label: "Appointments", val: appointments.length, target: "appointments" as TabId },
                        { label: "Services", val: services.length, target: "services" as TabId },
                        { label: "Blog Posts", val: posts.length, target: "posts" as TabId },
                      ].map((card) => (
                        <button
                          key={card.label}
                          type="button"
                          onClick={() => setTab(card.target)}
                          className="rounded-2xl border border-[#E3E8F2] bg-white p-5 text-left hover:border-[#0B1F4D]/35 transition-colors cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-slate-500">
                            {card.label}
                          </p>
                          <p className="mt-1 text-3xl font-extrabold text-[#0B1F4D]">
                            {card.val}
                          </p>
                        </button>
                      ))}
                    </div>

                    <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-3">
                      <h2 className="text-base font-bold text-[#0B1F4D]">
                        No-Code Management Capabilities Active
                      </h2>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        From this dashboard you can add/edit/delete Services, publish multilingual Blog articles and FAQs, build new Landing Pages (`/p/slug`), upload Banners, respond to Quote Leads &amp; Online Appointments, configure Google Analytics 4 / GTM / Meta Pixel, and download or restore full database backups — without needing a developer.
                      </p>
                    </div>
                  </div>
                )}

                {tab === "leads" && (
                  <LeadsManager
                    leads={leads}
                    whatsappNumber={settings?.contact.whatsappNumber || "966550366874"}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "appointments" && (
                  <AppointmentsManager
                    appointments={appointments}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "services" && (
                  <ServicesManager
                    services={services}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "pages" && (
                  <PagesManager
                    pages={pages}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "posts" && (
                  <PostsManager
                    posts={posts}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "faqs" && (
                  <FaqsManager
                    faqs={faqs}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "testimonials" && (
                  <TestimonialsManager
                    testimonials={testimonials}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "media" && (
                  <MediaManager
                    media={media}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "settings" && settings && (
                  <SettingsManager
                    initialSettings={settings}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "backup" && (
                  <BackupManager
                    dbMode={dbMode}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
