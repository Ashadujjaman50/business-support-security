"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Link2, Unlink, RefreshCw } from "lucide-react";
import { useConfirm } from "./ConfirmModal";

interface FbPageOption {
  id: string;
  name: string;
  category?: string;
  access_token: string;
}

interface FbIntegrationState {
  connected: boolean;
  pageId: string;
  pageName: string;
  pageCategory?: string;
  autoReplyEnabled: boolean;
  connectedAt?: string;
}

export function FacebookIntegrationCard({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [oauthConfigured, setOauthConfigured] = useState(false);
  const [integration, setIntegration] = useState<FbIntegrationState>({
    connected: false,
    pageId: "",
    pageName: "",
    autoReplyEnabled: true,
  });

  const [pagePickerList, setPagePickerList] = useState<FbPageOption[] | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const { askConfirm, confirmModal } = useConfirm();

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/facebook/integration", {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setOauthConfigured(Boolean(data.oauthConfigured));
      if (data.integration) setIntegration(data.integration);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const connectSpecificPage = useCallback(
    async (page: {
      pageId: string;
      pageName: string;
      pageCategory?: string;
      pageAccessToken: string;
    }) => {
      setSubmitting(true);
      try {
        const res = await fetch("/api/v1/facebook/integration", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(page),
        });
        const data = await res.json();
        if (!res.ok) {
          onNotify(data.error || "Failed to connect Facebook Page.");
        } else {
          setIntegration(data.integration);
          setPagePickerList(null);
          onNotify(`Successfully connected to Facebook page ${page.pageName}`);
        }
      } finally {
        setSubmitting(false);
      }
    },
    [onNotify]
  );

  // Listen for OAuth popup messages (fb-pages-list or fb-oauth-error)
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (ev.data?.type === "fb-pages-list") {
        const pages: FbPageOption[] = ev.data.pages || [];
        if (pages.length === 0) {
          onNotify(
            "Warning: No Facebook Pages returned. In the Facebook popup, click 'Edit settings' and select your Page(s) to grant access."
          );
        } else {
          setPagePickerList(pages);
        }
      } else if (ev.data?.type === "fb-oauth-error") {
        onNotify(ev.data.error || "Facebook OAuth failed.");
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onNotify]);

  const openOAuthPopup = () => {
    if (!oauthConfigured) {
      onNotify(
        "Facebook App ID & Secret are not configured in .env yet (FACEBOOK_APP_ID, FACEBOOK_APP_SECRET)."
      );
      return;
    }
    const w = 540;
    const h = 680;
    const left = window.screenX + (window.outerWidth - w) / 2;
    const top = window.screenY + (window.outerHeight - h) / 2;
    window.open(
      "/api/v1/facebook/oauth/start",
      "fb-oauth-popup",
      `width=${w},height=${h},left=${left},top=${top}`
    );
  };

  const handleDisconnect = async () => {
    const ok = await askConfirm({
      title: "Disconnect Facebook Page?",
      message: `Your admin inbox will stop receiving or sending replies for "${
        integration.pageName || integration.pageId
      }". You can reconnect anytime.`,
      confirmLabel: "Disconnect",
    });
    if (!ok) return;

    const res = await fetch("/api/v1/facebook/integration", {
      method: "DELETE",
    });
    if (res.ok) {
      setIntegration({
        connected: false,
        pageId: "",
        pageName: "",
        autoReplyEnabled: true,
      });
      onNotify("Disconnected from Facebook Page.");
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6 text-xs text-slate-500">
        Loading Facebook Messenger integration...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {confirmModal}

      {/* Select a Facebook Page Modal (after OAuth) */}
      {pagePickerList && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071535]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E3E8F2] bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-extrabold text-[#0B1F4D]">
              Select a Facebook Page to Connect
            </h3>
            <div className="max-h-72 overflow-y-auto space-y-2">
              {pagePickerList.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    connectSpecificPage({
                      pageId: p.id,
                      pageName: p.name,
                      pageCategory: p.category,
                      pageAccessToken: p.access_token,
                    })
                  }
                  className="w-full rounded-xl border border-[#E3E8F2] p-3.5 text-left hover:border-[#0B1F4D] hover:bg-[#F6F8FB] transition-colors cursor-pointer"
                >
                  <p className="text-sm font-bold text-[#0B1F4D]">{p.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {p.category ? `${p.category} · ` : ""}ID: {p.id}
                  </p>
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPagePickerList(null)}
                className="rounded-lg border border-[#E3E8F2] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-[#E3E8F2] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1877F2]/10 text-[#1877F2] font-extrabold text-lg">
              f
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-[#0B1F4D]">
                  Facebook Messenger
                </h3>
                {integration.connected ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Connected
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                    Not Connected
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {integration.connected
                  ? `Connected to ${integration.pageName} (${integration.pageId})`
                  : "Connect your Facebook Page to receive and reply to Messenger conversations directly from Admin."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadStatus}
              className="rounded-lg border border-[#E3E8F2] p-2 text-slate-500 hover:bg-slate-50 cursor-pointer"
              title="Refresh status"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            {integration.connected ? (
              <button
                type="button"
                onClick={handleDisconnect}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C81E3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#A6162E] cursor-pointer"
              >
                <Unlink className="h-3.5 w-3.5" />
                <span>Disconnect</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openOAuthPopup}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F4D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>Connect Page</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
