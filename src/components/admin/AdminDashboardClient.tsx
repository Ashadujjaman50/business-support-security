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
  Users,
  Activity,
  MessageSquare,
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
  DbTeamUser,
  DbTestimonial,
} from "@/lib/cms";
import type { DbActivityLog } from "@/lib/activity";
import type { AdminSession } from "@/lib/auth";
import { ServicesManager } from "./ServicesManager";
import {
  LeadsManager,
  AppointmentsManager,
} from "./LeadsAppointmentsManagers";
import {
  PostsManager,
  FaqsManager,
  TestimonialsManager,
} from "./ContentManagers";
import { LandingPageBuilder } from "./LandingPageBuilder";
import { TeamManager, ActivityLogPanel } from "./TeamActivityManagers";
import { LiveChatManager, type AdminChatSession } from "./LiveChatManager";
import {
  MediaManager,
  SettingsManager,
  BackupManager,
} from "./SettingsMediaBackup";

type TabId =
  | "overview"
  | "livechat"
  | "leads"
  | "appointments"
  | "team"
  | "activity"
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
  const isSuperAdmin = user.role === "SUPER_ADMIN";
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
  const [users, setUsers] = useState<DbTeamUser[]>([]);
  const [logs, setLogs] = useState<DbActivityLog[]>([]);
  const [chatSessions, setChatSessions] = useState<AdminChatSession[]>([]);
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
        usersRes,
        actRes,
        chatRes,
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
        fetch("/api/v1/users"),
        fetch("/api/v1/activity"),
        fetch("/api/v1/chat/admin"),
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
        usersData,
        actData,
        chatData,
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
        usersRes.json(),
        actRes.json(),
        chatRes.json(),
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
      setUsers(usersData.users || []);
      setLogs(actData.logs || []);
      setChatSessions(chatData.sessions || []);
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

  type NavItem = {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    superOnly?: boolean;
  };

  const navGroups: { title: string; items: NavItem[] }[] = [
    {
      title: "CRM & Team",
      items: [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        {
          id: "livechat",
          label: "Live Chat",
          icon: MessageSquare,
          badge: chatSessions.filter(
            (c) => c.status !== "CLOSED" && !c.assigned_to
          ).length,
        },
        {
          id: "leads",
          label: "Leads & Inquiries",
          icon: Inbox,
          badge: leads.filter((l) => l.status === "NEW").length,
        },
        {
          id: "appointments",
          label: "Appointments",
          icon: CalendarClock,
          badge: appointments.filter((a) => a.status === "PENDING").length,
        },
        { id: "team", label: "Team & Moderators", icon: Users, superOnly: true },
        { id: "activity", label: "Activity Log", icon: Activity },
      ],
    },
    {
      title: "Website Content",
      items: [
        { id: "services", label: "Services", icon: Briefcase, superOnly: true },
        { id: "pages", label: "Landing Pages", icon: FileText, superOnly: true },
        { id: "posts", label: "Blog & News", icon: Newspaper, superOnly: true },
        { id: "faqs", label: "FAQs", icon: HelpCircle, superOnly: true },
        {
          id: "testimonials",
          label: "Testimonials",
          icon: MessageSquareQuote,
          superOnly: true,
        },
        { id: "media", label: "Media & Banners", icon: ImageIcon, superOnly: true },
      ],
    },
    {
      title: "System",
      items: [
        {
          id: "settings",
          label: "Settings & Pixels",
          icon: Settings,
          superOnly: true,
        },
        {
          id: "backup",
          label: "Backup & Restore",
          icon: DatabaseBackup,
          superOnly: true,
        },
      ],
    },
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
              Signed in as <strong>{user.name}</strong> ({user.email}) ·{" "}
              <span className="font-bold text-[#C81E3A]">{user.role}</span> · DB:{" "}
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
          {/* Grouped Sidebar */}
          <aside className="lg:col-span-3 rounded-2xl border border-[#E3E8F2] bg-white p-3.5 space-y-5">
            {navGroups.map((group) => {
              const visibleItems = group.items.filter(
                (i) => isSuperAdmin || !i.superOnly
              );
              if (visibleItems.length === 0) return null;
              return (
                <div key={group.title} className="space-y-1">
                  <p className="px-3 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                    {group.title}
                  </p>
                  {visibleItems.map((item) => {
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
                </div>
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
                        {
                          label: isSuperAdmin ? "Total Leads" : "My Assigned Leads",
                          val: leads.length,
                          target: "leads" as TabId,
                        },
                        {
                          label: "Appointments",
                          val: appointments.length,
                          target: "appointments" as TabId,
                        },
                        {
                          label: isSuperAdmin ? "Team Members" : "My Activity",
                          val: isSuperAdmin ? users.length : logs.length,
                          target: (isSuperAdmin ? "team" : "activity") as TabId,
                        },
                        {
                          label: "Services",
                          val: services.length,
                          target: (isSuperAdmin ? "services" : "overview") as TabId,
                        },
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

                    {/* Recent Activity Preview */}
                    <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#0B1F4D]">
                          Recent Team Activity
                        </h2>
                        <button
                          type="button"
                          onClick={() => setTab("activity")}
                          className="text-xs font-bold text-[#C81E3A] hover:underline cursor-pointer"
                        >
                          View All →
                        </button>
                      </div>
                      {logs.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No activity recorded yet.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#E3E8F2] text-xs">
                          {logs.slice(0, 5).map((l) => (
                            <li
                              key={l.id}
                              className="py-2.5 flex items-center justify-between gap-4"
                            >
                              <div>
                                <span className="font-bold text-[#0B1F4D]">
                                  {l.actor_name}
                                </span>{" "}
                                <span className="text-slate-600">
                                  — {l.details}
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-400 whitespace-nowrap">
                                {new Date(l.created_at).toLocaleString()}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}

                {tab === "livechat" && (
                  <LiveChatManager
                    initialSessions={chatSessions}
                    team={users}
                    isSuperAdmin={isSuperAdmin}
                    currentUserId={user.userId}
                    onSessionsChange={setChatSessions}
                  />
                )}

                {tab === "leads" && (
                  <LeadsManager
                    leads={leads}
                    users={users}
                    isSuperAdmin={isSuperAdmin}
                    whatsappNumber={
                      settings?.contact.whatsappNumber || "966550366874"
                    }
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

                {tab === "team" && isSuperAdmin && (
                  <TeamManager
                    users={users}
                    currentUserId={user.userId}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "activity" && <ActivityLogPanel logs={logs} />}

                {tab === "services" && isSuperAdmin && (
                  <ServicesManager
                    services={services}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "pages" && isSuperAdmin && (
                  <LandingPageBuilder
                    pages={pages}
                    media={media}
                    onRefresh={loadAll}
                    onMediaUploaded={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "posts" && isSuperAdmin && (
                  <PostsManager
                    posts={posts}
                    media={media}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "faqs" && isSuperAdmin && (
                  <FaqsManager
                    faqs={faqs}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "testimonials" && isSuperAdmin && (
                  <TestimonialsManager
                    testimonials={testimonials}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "media" && isSuperAdmin && (
                  <MediaManager
                    media={media}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "settings" && isSuperAdmin && settings && (
                  <SettingsManager
                    initialSettings={settings}
                    media={media}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "backup" && isSuperAdmin && (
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
