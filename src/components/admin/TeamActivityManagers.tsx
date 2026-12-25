"use client";

import React, { useState } from "react";
import { Plus, Trash2, Shield, UserCheck, UserX, Activity, X } from "lucide-react";
import type { DbTeamUser } from "@/lib/cms";
import type { DbActivityLog } from "@/lib/activity";

export function TeamManager({
  users,
  currentUserId,
  onRefresh,
  onNotify,
}: {
  users: DbTeamUser[];
  currentUserId: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"MODERATOR" | "SUPER_ADMIN">("MODERATOR");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to add team member");
      } else {
        onNotify(`${name} added as ${role}!`);
        setName("");
        setEmail("");
        setPassword("");
        setRole("MODERATOR");
        setShowForm(false);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u: DbTeamUser) => {
    const res = await fetch(`/api/v1/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.is_active }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Update failed");
    } else {
      onNotify(`${u.name} is now ${!u.is_active ? "Active" : "Disabled"}.`);
      await onRefresh();
    }
  };

  const handleDelete = async (u: DbTeamUser) => {
    if (!confirm(`Remove team member "${u.name}"?`)) return;
    const res = await fetch(`/api/v1/users/${u.id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Team member removed.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            Team &amp; Moderators ({users.length})
          </h2>
          <p className="text-xs text-slate-500">
            Add employees as Moderators, assign leads to them, and monitor their work in Activity Log.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#C81E3A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#A6162E] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Employee / Moderator</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#E3E8F2] bg-white p-6 space-y-4 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-[#E3E8F2] pb-2">
            <h3 className="text-sm font-bold text-[#0B1F4D]">
              Create Team Member Account
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Full Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tariq Advisor"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Login Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tariq@businesssupport.sa"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Password * (min 6 chars)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Role</label>
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "MODERATOR" | "SUPER_ADMIN")
                }
                className="w-full rounded-lg border border-[#D8E0EE] px-3 py-2 text-sm"
              >
                <option value="MODERATOR">MODERATOR (Assigned Leads)</option>
                <option value="SUPER_ADMIN">SUPER ADMIN (Full Access)</option>
              </select>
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
              className="rounded-lg bg-[#0B1F4D] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {saving ? "Adding..." : "Create Account"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {users.map((u) => {
          const isSelf = u.id === currentUserId;
          return (
            <div
              key={u.id}
              className="rounded-2xl border border-[#E3E8F2] bg-white p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F8FB] text-[#0B1F4D]">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[#0B1F4D]">
                      {u.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        u.role === "SUPER_ADMIN"
                          ? "bg-[#0B1F4D] text-white"
                          : "bg-[#FDF2F4] text-[#C81E3A]"
                      }`}
                    >
                      {u.role}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        u.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {u.is_active ? "Active" : "Disabled"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {u.email} · Last login:{" "}
                    {u.last_login_at
                      ? new Date(u.last_login_at).toLocaleString()
                      : "Never"}
                  </p>
                </div>
              </div>

              {!isSelf && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleActive(u)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E3E8F2] px-3 py-1.5 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
                  >
                    {u.is_active ? (
                      <>
                        <UserX className="h-3.5 w-3.5 text-amber-600" />
                        <span>Disable</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Enable</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(u)}
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ActivityLogPanel({ logs }: { logs: DbActivityLog[] }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#0B1F4D]">
          Team &amp; Moderator Activity Log ({logs.length})
        </h2>
        <p className="text-xs text-slate-500">
          Real-time audit trail of who worked on which lead, what changes were made, and exact timestamps.
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-10 text-center text-sm text-slate-500">
          No activity recorded yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E3E8F2] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E3E8F2] bg-[#F6F8FB] text-[#0B1F4D]">
                  <th className="px-4 py-3 font-bold">Date &amp; Time</th>
                  <th className="px-4 py-3 font-bold">Team Member</th>
                  <th className="px-4 py-3 font-bold">Action</th>
                  <th className="px-4 py-3 font-bold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E8F2]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F9FBFE]">
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#0B1F4D]">{log.actor_name}</p>
                      <p className="text-[11px] text-slate-400">
                        {log.actor_email} · {log.actor_role}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[10px] font-bold text-[#C81E3A]">
                        <Activity className="h-3 w-3" />
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
