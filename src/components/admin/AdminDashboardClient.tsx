"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
  MessagesSquare,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  Menu,
  Trophy,
  UserCheck,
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
  DbSuccessStory,
  DbTeamMember,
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
  FacebookMessagesManager,
  type FbConversationRow,
} from "./FacebookMessagesManager";
import {
  MediaManager,
  SettingsManager,
  BackupManager,
} from "./SettingsMediaBackup";
import {
  SuccessStoriesManager,
  OurTeamManager,
} from "./SuccessTeamManagers";

type TabId =
  | "overview"
  | "livechat"
  | "facebook"
  | "leads"
  | "appointments"
  | "team"
  | "activity"
  | "services"
  | "pages"
  | "posts"
  | "stories"
  | "our-team"
  | "faqs"
  | "testimonials"
  | "media"
  | "settings"
  | "backup";

const VALID_TABS: TabId[] = [
  "overview",
  "livechat",
  "facebook",
  "leads",
  "appointments",
  "team",
  "activity",
  "services",
  "pages",
  "posts",
  "stories",
  "our-team",
  "faqs",
  "testimonials",
  "media",
  "settings",
  "backup",
];

function normalizeTab(val?: string): TabId {
  return VALID_TABS.includes(val as TabId) ? (val as TabId) : "overview";
}

interface Props {
  user: AdminSession;
  dbMode: string;
  initialTab?: string;
  initialPageAction?: "create" | "edit" | null;
  initialEditPageId?: string | null;
  initialServiceAction?: "create" | "edit" | null;
  initialEditServiceId?: string | null;
  initialPostAction?: "create" | "edit" | null;
  initialEditPostId?: string | null;
  fbMessengerEnabled?: boolean;
}

export function AdminDashboardClient({
  user,
  dbMode,
  initialTab,
  initialPageAction = null,
  initialEditPageId = null,
  initialServiceAction = null,
  initialEditServiceId = null,
  initialPostAction = null,
  initialEditPostId = null,
  fbMessengerEnabled = false,
}: Props) {
  const router = useRouter();
  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const hasAdminAccess =
    user.role === "SUPER_ADMIN" || user.role === "ADMIN";
  const [tab, setTab] = useState<TabId>(() => normalizeTab(initialTab));
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pageAction, setPageAction] = useState<"create" | "edit" | null>(
    initialPageAction
  );
  const [editPageId, setEditPageId] = useState<string | null>(
    initialEditPageId
  );
  const [serviceAction, setServiceAction] = useState<"create" | "edit" | null>(
    initialServiceAction
  );
  const [editServiceId, setEditServiceId] = useState<string | null>(
    initialEditServiceId
  );
  const [postAction, setPostAction] = useState<"create" | "edit" | null>(
    initialPostAction
  );
  const [editPostId, setEditPostId] = useState<string | null>(
    initialEditPostId
  );
  const [toast, setToast] = useState<{
    message: string;
    tone: "success" | "warning" | "error";
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [loading, setLoading] = useState(true);

  const [services, setServices] = useState<DbService[]>([]);
  const [pages, setPages] = useState<DbPage[]>([]);
  const [posts, setPosts] = useState<DbPost[]>([]);
  const [stories, setStories] = useState<DbSuccessStory[]>([]);
  const [teamMembers, setTeamMembers] = useState<DbTeamMember[]>([]);
  const [faqs, setFaqs] = useState<DbFaq[]>([]);
  const [testimonials, setTestimonials] = useState<DbTestimonial[]>([]);
  const [leads, setLeads] = useState<DbLead[]>([]);
  const [appointments, setAppointments] = useState<DbAppointment[]>([]);
  const [media, setMedia] = useState<DbMediaAsset[]>([]);
  const [users, setUsers] = useState<DbTeamUser[]>([]);
  const [logs, setLogs] = useState<DbActivityLog[]>([]);
  const [chatSessions, setChatSessions] = useState<AdminChatSession[]>([]);
  const [fbConversations, setFbConversations] = useState<FbConversationRow[]>([]);
  const [settings, setSettings] = useState<AllSiteSettings | null>(null);

  const notify = useCallback((msg: string) => {
    const tone: "success" | "warning" | "error" =
      /fail|error|already exists|invalid|cannot|forbidden|unauthorized|not found|too small|required|wrong/i.test(
        msg
      )
        ? "error"
        : /disabled|removed|deleted|warning|no facebook pages/i.test(msg)
        ? "warning"
        : "success";

    setToast({ message: msg, tone });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [
        svcRes,
        pageRes,
        postRes,
        storiesRes,
        teamRes,
        faqRes,
        testRes,
        leadRes,
        apptRes,
        mediaRes,
        setRes,
        usersRes,
        actRes,
        chatRes,
        fbRes,
      ] = await Promise.all([
        fetch("/api/v1/services?all=1"),
        fetch("/api/v1/pages?all=1"),
        fetch("/api/v1/posts?all=1"),
        fetch("/api/v1/success-stories?all=1"),
        fetch("/api/v1/team?all=1"),
        fetch("/api/v1/faqs?all=1"),
        fetch("/api/v1/testimonials?all=1"),
        fetch("/api/v1/leads"),
        fetch("/api/v1/appointments"),
        fetch("/api/v1/media"),
        fetch("/api/v1/settings"),
        fetch("/api/v1/users"),
        fetch("/api/v1/activity"),
        fetch("/api/v1/chat/admin"),
        fbMessengerEnabled
          ? fetch("/api/v1/facebook/conversations")
          : Promise.resolve(null),
      ]);

      const [
        svcData,
        pageData,
        postData,
        storiesData,
        teamData,
        faqData,
        testData,
        leadData,
        apptData,
        mediaData,
        setData,
        usersData,
        actData,
        chatData,
        fbData,
      ] = await Promise.all([
        svcRes.json(),
        pageRes.json(),
        postRes.json(),
        storiesRes.json(),
        teamRes.json(),
        faqRes.json(),
        testRes.json(),
        leadRes.json(),
        apptRes.json(),
        mediaRes.json(),
        setRes.json(),
        usersRes.json(),
        actRes.json(),
        chatRes.json(),
        fbRes ? fbRes.json() : Promise.resolve({ conversations: [] }),
      ]);

      setServices(svcData.services || []);
      setPages(pageData.pages || []);
      setPosts(postData.posts || []);
      setStories(storiesData.stories || []);
      setTeamMembers(teamData.members || []);
      setFaqs(faqData.faqs || []);
      setTestimonials(testData.testimonials || []);
      setLeads(leadData.leads || []);
      setAppointments(apptData.appointments || []);
      setMedia(mediaData.media || []);
      setSettings(setData.settings || null);
      setUsers(usersData.users || []);
      setLogs(actData.logs || []);
      setChatSessions(chatData.sessions || []);
      setFbConversations(fbData.conversations || []);
    } finally {
      setLoading(false);
    }
  }, [fbMessengerEnabled]);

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

  // Live 3s background polling for Live Chat & Facebook sidebar count badges
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const [chatRes, fbRes] = await Promise.all([
          fetch("/api/v1/chat/admin", { cache: "no-store" }),
          fbMessengerEnabled
            ? fetch("/api/v1/facebook/conversations", { cache: "no-store" })
            : Promise.resolve(null),
        ]);
        if (chatRes.ok) {
          const chatData = await chatRes.json();
          if (Array.isArray(chatData.sessions)) {
            setChatSessions(chatData.sessions);
          }
        }
        if (fbRes && fbRes.ok) {
          const fbData = await fbRes.json();
          if (Array.isArray(fbData.conversations)) {
            setFbConversations(fbData.conversations);
          }
        }
      } catch {
        // ignore transient poll errors
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [fbMessengerEnabled]);

  const selectTab = useCallback((nextTab: TabId) => {
    setTab(nextTab);
    setMobileNavOpen(false);
    setPageAction(null);
    setEditPageId(null);
    setServiceAction(null);
    setEditServiceId(null);
    setPostAction(null);
    setEditPostId(null);
    if (typeof window !== "undefined") {
      const targetUrl =
        nextTab === "overview" ? "/admin" : `/admin/${nextTab}`;
      if (window.location.pathname !== targetUrl) {
        window.history.pushState(null, "", targetUrl);
      }
    }
  }, []);

  const navigatePageAction = useCallback(
    (action: "create" | "edit" | null, id?: string) => {
      setPageAction(action);
      setEditPageId(id || null);
      if (typeof window !== "undefined") {
        const targetUrl =
          action === "create"
            ? "/admin/pages/create"
            : action === "edit" && id
            ? `/admin/pages/edit/${id}`
            : "/admin/pages";
        if (window.location.pathname !== targetUrl) {
          window.history.pushState(null, "", targetUrl);
        }
      }
    },
    []
  );

  const navigateServiceAction = useCallback(
    (action: "create" | "edit" | null, id?: string) => {
      setServiceAction(action);
      setEditServiceId(id || null);
      if (typeof window !== "undefined") {
        const targetUrl =
          action === "create"
            ? "/admin/services/create"
            : action === "edit" && id
            ? `/admin/services/edit/${id}`
            : "/admin/services";
        if (window.location.pathname !== targetUrl) {
          window.history.pushState(null, "", targetUrl);
        }
      }
    },
    []
  );

  const navigatePostAction = useCallback(
    (action: "create" | "edit" | null, id?: string) => {
      setPostAction(action);
      setEditPostId(id || null);
      if (typeof window !== "undefined") {
        const targetUrl =
          action === "create"
            ? "/admin/posts/create"
            : action === "edit" && id
            ? `/admin/posts/edit/${id}`
            : "/admin/posts";
        if (window.location.pathname !== targetUrl) {
          window.history.pushState(null, "", targetUrl);
        }
      }
    },
    []
  );

  useEffect(() => {
    const onPopState = () => {
      const parts = window.location.pathname
        .replace(/^\/admin\/?/, "")
        .split("/")
        .filter(Boolean);
      const seg = parts[0];
      setTab(normalizeTab(seg || undefined));
      if (seg === "pages" && parts[1] === "create") {
        setPageAction("create");
        setEditPageId(null);
      } else if (seg === "pages" && parts[1] === "edit" && parts[2]) {
        setPageAction("edit");
        setEditPageId(parts[2]);
      } else {
        setPageAction(null);
        setEditPageId(null);
      }
      if (seg === "services" && parts[1] === "create") {
        setServiceAction("create");
        setEditServiceId(null);
      } else if (seg === "services" && parts[1] === "edit" && parts[2]) {
        setServiceAction("edit");
        setEditServiceId(parts[2]);
      } else {
        setServiceAction(null);
        setEditServiceId(null);
      }
      if (seg === "posts" && parts[1] === "create") {
        setPostAction("create");
        setEditPostId(null);
      } else if (seg === "posts" && parts[1] === "edit" && parts[2]) {
        setPostAction("edit");
        setEditPostId(parts[2]);
      } else {
        setPostAction(null);
        setEditPostId(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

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
    adminOnly?: boolean;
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
            (c) =>
              c.status !== "CLOSED" &&
              (!c.assigned_to || c.last_sender_type === "visitor")
          ).length,
        },
        ...(fbMessengerEnabled
          ? [
              {
                id: "facebook" as TabId,
                label: "Facebook Messages",
                icon: MessagesSquare,
                badge: fbConversations.filter(
                  (c) =>
                    c.status !== "CLOSED" &&
                    (!c.assigned_to || c.last_sender_type === "visitor")
                ).length,
              },
            ]
          : []),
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
        { id: "services", label: "Services", icon: Briefcase, adminOnly: true },
        { id: "pages", label: "Landing Pages", icon: FileText, adminOnly: true },
        { id: "posts", label: "Blog & News", icon: Newspaper, adminOnly: true },
        { id: "stories", label: "Success Stories", icon: Trophy, adminOnly: true },
        { id: "our-team", label: "Our Team", icon: UserCheck, adminOnly: true },
        { id: "faqs", label: "FAQs", icon: HelpCircle, adminOnly: true },
        {
          id: "testimonials",
          label: "Testimonials",
          icon: MessageSquareQuote,
          adminOnly: true,
        },
        { id: "media", label: "Media & Banners", icon: ImageIcon, adminOnly: true },
      ],
    },
    {
      title: "System",
      items: [
        {
          id: "settings",
          label: "Settings & Pixels",
          icon: Settings,
          adminOnly: true,
        },
        {
          id: "backup",
          label: "Backup & Restore",
          icon: DatabaseBackup,
          adminOnly: true,
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB]" dir="ltr">
      {/* Admin Top Bar (Sticky) */}
      <div className="sticky top-0 z-40 border-b border-[#E3E8F2] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-3 py-2.5 sm:px-6 sm:py-3.5 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E3E8F2] bg-white text-[#0B1F4D] hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-extrabold text-[#0B1F4D] sm:text-lg">
                <span className="sm:hidden">BS Security Admin</span>
                <span className="hidden sm:inline">
                  BS Security — Admin CMS Dashboard
                </span>
              </h1>
              <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                <span className="hidden sm:inline">Signed in as </span>
                <strong>{user.name}</strong>
                <span className="hidden md:inline"> ({user.email})</span> ·{" "}
                <span className="font-bold text-[#C81E3A]">{user.role}</span>
                {isSuperAdmin && (
                  <span className="hidden sm:inline">
                    {" "}
                    · DB:{" "}
                    <span className="font-semibold text-emerald-700">
                      {dbMode}
                    </span>
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <Link
              href="/"
              target="_blank"
              title="View Website"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8F2] px-2.5 py-2 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 sm:px-3.5"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-2.5 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer sm:px-3.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-[#0B1F4D]/40 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E3E8F2] px-4 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-[#0B1F4D]">
                  BS Security Admin
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {user.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
              {navGroups.map((group) => {
                const visibleItems = group.items.filter((i) => {
                  if (i.superOnly) return isSuperAdmin;
                  if (i.adminOnly) return hasAdminAccess;
                  return true;
                });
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
                          onClick={() => selectTab(item.id)}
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
            </div>
          </aside>
        </div>
      )}

      {/* Floating Top-Right Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg transition-all ${
            toast.tone === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : toast.tone === "warning"
              ? "border-amber-200 bg-amber-50 text-amber-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {toast.tone === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          ) : toast.tone === "warning" ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          )}
          <span className="flex-1 leading-relaxed">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Close notification"
            className="rounded p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Grouped Sidebar (Desktop Sticky) */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 rounded-2xl border border-[#E3E8F2] bg-white p-3.5 space-y-5">
            {navGroups.map((group) => {
              const visibleItems = group.items.filter((i) => {
                if (i.superOnly) return isSuperAdmin;
                if (i.adminOnly) return hasAdminAccess;
                return true;
              });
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
                        onClick={() => selectTab(item.id)}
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
          <div className="lg:col-span-9 min-w-0">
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
                          label: hasAdminAccess ? "Total Leads" : "My Assigned Leads",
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
                          target: (hasAdminAccess ? "services" : "overview") as TabId,
                        },
                      ].map((card) => (
                        <button
                          key={card.label}
                          type="button"
                          onClick={() => selectTab(card.target)}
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
                          onClick={() => selectTab("activity")}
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
                    isSuperAdmin={hasAdminAccess}
                    currentUserId={user.userId}
                    onSessionsChange={setChatSessions}
                  />
                )}

                {tab === "facebook" && fbMessengerEnabled && (
                  <FacebookMessagesManager
                    team={users}
                    isSuperAdmin={hasAdminAccess}
                    currentUserId={user.userId}
                    onConversationsChange={setFbConversations}
                  />
                )}

                {tab === "leads" && (
                  <LeadsManager
                    leads={leads}
                    users={users}
                    isSuperAdmin={hasAdminAccess}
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
                    users={users}
                    isSuperAdmin={hasAdminAccess}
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

                {tab === "services" && hasAdminAccess && (
                  <ServicesManager
                    key={`${serviceAction || "list"}-${editServiceId || ""}`}
                    services={services}
                    serviceAction={serviceAction}
                    editServiceId={editServiceId}
                    onNavigateAction={navigateServiceAction}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "pages" && hasAdminAccess && (
                  <LandingPageBuilder
                    pages={pages}
                    media={media}
                    pageAction={pageAction}
                    editPageId={editPageId}
                    onNavigateAction={navigatePageAction}
                    onRefresh={loadAll}
                    onMediaUploaded={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "posts" && hasAdminAccess && (
                  <PostsManager
                    key={`${postAction || "list"}-${editPostId || ""}`}
                    posts={posts}
                    media={media}
                    postAction={postAction}
                    editPostId={editPostId}
                    onNavigateAction={navigatePostAction}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "stories" && hasAdminAccess && (
                  <SuccessStoriesManager
                    stories={stories}
                    media={media}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "our-team" && hasAdminAccess && (
                  <OurTeamManager
                    members={teamMembers}
                    media={media}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "faqs" && hasAdminAccess && (
                  <FaqsManager
                    faqs={faqs}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "testimonials" && hasAdminAccess && (
                  <TestimonialsManager
                    testimonials={testimonials}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "media" && hasAdminAccess && (
                  <MediaManager
                    media={media}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "settings" && hasAdminAccess && settings && (
                  <SettingsManager
                    initialSettings={settings}
                    media={media}
                    fbMessengerEnabled={fbMessengerEnabled}
                    onRefresh={loadAll}
                    onNotify={notify}
                  />
                )}

                {tab === "backup" && hasAdminAccess && (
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

      {/* Admin Bottom Bar */}
      <footer className="mt-auto border-t border-[#E3E8F2] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>Business Support &amp; Security — Admin CMS</span>
          <div className="flex items-center gap-3">
            <span className="rounded bg-[#F6F8FB] px-2 py-0.5 font-semibold text-[#0B1F4D]">
              Version 1.0.0
            </span>
            <span>
              Developed by{" "}
              <strong className="text-[#0B1F4D]">Shakherhat It</strong>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
