"use client";

import React, { useState } from "react";
import { Download, MessageCircle, Trash2, CheckCircle2, Save } from "lucide-react";
import type { DbAppointment, DbLead, DbTeamUser } from "@/lib/cms";

export function LeadsManager({
  leads,
  users,
  isSuperAdmin,
  whatsappNumber,
  onRefresh,
  onNotify,
}: {
  leads: DbLead[];
  users: DbTeamUser[];
  isSuperAdmin: boolean;
  whatsappNumber: string;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const [filter, setFilter] = useState("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState("ALL");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const visible = leads.filter((l) => {
    if (filter !== "ALL" && l.status !== filter) return false;
    if (assigneeFilter === "UNASSIGNED" && l.assigned_to) return false;
    if (
      assigneeFilter !== "ALL" &&
      assigneeFilter !== "UNASSIGNED" &&
      l.assigned_to !== assigneeFilter
    ) {
      return false;
    }
    return true;
  });

  const updateLead = async (
    id: string,
    status: string,
    notes: string,
    assignedTo?: string
  ) => {
    const res = await fetch(`/api/v1/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes, assignedTo }),
    });
    if (res.ok) {
      onNotify("Lead updated & logged in Activity Log.");
      await onRefresh();
    } else {
      const data = await res.json();
      onNotify(data.error || "Failed to update lead");
    }
  };

  const deleteLead = async (id: string) => {
    if (!confirm("Delete this inquiry?")) return;
    const res = await fetch(`/api/v1/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("Lead deleted.");
      await onRefresh();
    }
  };

  const exportCsv = () => {
    const headers = [
      "Date",
      "Name",
      "Phone",
      "Email",
      "Nationality",
      "Service",
      "Status",
      "AssignedTo",
      "Notes",
      "Message",
    ];
    const rows = visible.map((l) => {
      const assignee = users.find((u) => u.id === l.assigned_to)?.name || "";
      return [
        l.created_at,
        l.name,
        l.phone,
        l.email,
        l.nationality,
        l.service,
        l.status,
        assignee,
        (l.notes || "").replace(/"/g, '""'),
        (l.message || "").replace(/"/g, '""'),
      ];
    });
    const csv = [
      headers.join(","),
      ...rows.map((r) => r.map((v) => `"${v ?? ""}"`).join(",")),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F4D]">
            Customer Inquiries &amp; Leads ({leads.length})
          </h2>
          <p className="text-xs text-slate-500">
            {isSuperAdmin
              ? "Assign leads to Moderators, track progress notes, reply via WhatsApp, or export CSV."
              : "Showing leads assigned to you. Update status and add work notes as you follow up."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-[#E3E8F2] bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">NEW</option>
            <option value="CONTACTED">CONTACTED</option>
            <option value="IN_PROGRESS">IN PROGRESS</option>
            <option value="QUALIFIED">QUALIFIED</option>
            <option value="CLOSED">CLOSED</option>
          </select>

          {isSuperAdmin && (
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="rounded-lg border border-[#E3E8F2] bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="ALL">All Team Members</option>
              <option value="UNASSIGNED">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3E8F2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1F4D] hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-10 text-center text-sm text-slate-500">
          No customer inquiries matching this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((lead) => {
            const cleanPhone = (lead.phone || whatsappNumber).replace(/[^0-9]/g, "");
            const draftNote =
              noteDrafts[lead.id] !== undefined
                ? noteDrafts[lead.id]
                : lead.notes || "";
            const assignedUser = users.find((u) => u.id === lead.assigned_to);

            return (
              <div
                key={lead.id}
                className="rounded-2xl border border-[#E3E8F2] bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0B1F4D]">
                        {lead.name}
                      </h3>
                      <span className="rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-bold text-[#C81E3A]">
                        {lead.status}
                      </span>
                      {assignedUser && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B1F4D]">
                          Assigned: {assignedUser.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5" dir="ltr">
                      {lead.phone} {lead.email ? `· ${lead.email}` : ""}{" "}
                      {lead.nationality ? `· ${lead.nationality}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isSuperAdmin && (
                      <select
                        value={lead.assigned_to || ""}
                        onChange={(e) =>
                          updateLead(
                            lead.id,
                            lead.status,
                            draftNote,
                            e.target.value
                          )
                        }
                        className="rounded-lg border border-[#E3E8F2] px-2.5 py-1.5 text-xs font-semibold text-[#0B1F4D]"
                        title="Assign to Moderator"
                      >
                        <option value="">Unassigned</option>
                        {users
                          .filter((u) => u.is_active)
                          .map((u) => (
                            <option key={u.id} value={u.id}>
                              Assign: {u.name}
                            </option>
                          ))}
                      </select>
                    )}

                    <select
                      value={lead.status}
                      onChange={(e) =>
                        updateLead(
                          lead.id,
                          e.target.value,
                          draftNote,
                          lead.assigned_to
                        )
                      }
                      className="rounded-lg border border-[#E3E8F2] px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="IN_PROGRESS">IN PROGRESS</option>
                      <option value="QUALIFIED">QUALIFIED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>

                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Hello ${lead.name}, thank you for contacting Business Support and Security regarding ${
                          lead.service || "Saudi company formation"
                        }.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1ebe5d]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => deleteLead(lead.id)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {lead.service && (
                  <p className="text-xs font-semibold text-[#0B1F4D]">
                    Service: {lead.service}
                  </p>
                )}
                {lead.message && (
                  <p className="rounded-lg bg-[#F6F8FB] p-3 text-xs text-slate-700">
                    {lead.message}
                  </p>
                )}

                {/* Moderator / Admin Work Notes */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={draftNote}
                    onChange={(e) =>
                      setNoteDrafts({
                        ...noteDrafts,
                        [lead.id]: e.target.value,
                      })
                    }
                    placeholder="Add follow-up / work progress note..."
                    className="flex-1 rounded-lg border border-[#D8E0EE] bg-[#F9FBFE] px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateLead(
                        lead.id,
                        lead.status,
                        draftNote,
                        lead.assigned_to
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F4D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Note</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AppointmentsManager({
  appointments,
  onRefresh,
  onNotify,
}: {
  appointments: DbAppointment[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const updateStatus = async (id: string, status: string, notes: string) => {
    const res = await fetch(`/api/v1/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes }),
    });
    if (res.ok) {
      onNotify("Appointment status updated.");
      await onRefresh();
    }
  };

  const deleteAppt = async (id: string) => {
    if (!confirm("Delete this booking?")) return;
    const res = await fetch(`/api/v1/appointments/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onNotify("Booking removed.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#0B1F4D]">
          Free Consultations &amp; Appointments ({appointments.length})
        </h2>
        <p className="text-xs text-slate-500">
          Manage consultation bookings scheduled via the /book page.
        </p>
      </div>

      {appointments.length === 0 ? (
        <div className="rounded-2xl border border-[#E3E8F2] bg-white p-10 text-center text-sm text-slate-500">
          No appointments booked yet.
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appt) => {
            const cleanPhone = appt.phone.replace(/[^0-9]/g, "");
            return (
              <div
                key={appt.id}
                className="rounded-2xl border border-[#E3E8F2] bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#0B1F4D]">
                        {appt.client_name}
                      </h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        {appt.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      <strong>{appt.preferred_date}</strong> at{" "}
                      <strong>{appt.preferred_slot}</strong> ({appt.timezone}) ·{" "}
                      {appt.meeting_type}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5" dir="ltr">
                      {appt.phone} {appt.email ? `· ${appt.email}` : ""} ·{" "}
                      {appt.service}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={appt.status}
                      onChange={(e) =>
                        updateStatus(appt.id, e.target.value, appt.notes || "")
                      }
                      className="rounded-lg border border-[#E3E8F2] px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Hello ${appt.client_name}, your Saudi Business Consultation is scheduled for ${appt.preferred_date} (${appt.preferred_slot}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Confirm WA</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteAppt(appt.id)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {appt.notes && (
                  <p className="rounded-lg bg-[#F6F8FB] p-3 text-xs text-slate-700">
                    {appt.notes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
