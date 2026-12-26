"use client";

import React, { useState } from "react";
import {
  Download,
  Trash2,
  CheckCircle2,
  Save,
  Calendar,
  Clock,
  Video,
  Briefcase,
  Phone,
  Mail,
  Globe,
} from "lucide-react";
import type { DbAppointment, DbLead, DbTeamUser } from "@/lib/cms";
import { useConfirm } from "./ConfirmModal";
import { WhatsAppIcon } from "../WhatsAppIcon";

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
  const { askConfirm, confirmModal } = useConfirm();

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
    const ok = await askConfirm({
      title: "Delete Inquiry",
      message: "Are you sure you want to delete this customer inquiry?",
      confirmLabel: "Delete",
    });
    if (!ok) return;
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
      {confirmModal}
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
                {/* Top Header Row: Name + Badges on left, Assign + Status on right */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#0B1F4D]">
                      {lead.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        lead.status === "QUALIFIED"
                          ? "bg-emerald-50 text-emerald-700"
                          : lead.status === "NEW"
                          ? "bg-[#FDF2F4] text-[#C81E3A]"
                          : lead.status === "CLOSED"
                          ? "bg-slate-100 text-slate-600"
                          : "bg-blue-50 text-[#0B1F4D]"
                      }`}
                    >
                      {lead.status.replace("_", " ")}
                    </span>
                    {assignedUser && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B1F4D]">
                        Assigned: {assignedUser.name} ({assignedUser.role})
                      </span>
                    )}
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
                        className="rounded-lg border border-[#E3E8F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1F4D]"
                        title="Assign to Moderator"
                      >
                        <option value="">Unassigned</option>
                        {users
                          .filter((u) => u.is_active)
                          .map((u) => (
                            <option key={u.id} value={u.id}>
                              Assign: {u.name} ({u.role})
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
                      className="rounded-lg border border-[#E3E8F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0D1B36]"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="IN_PROGRESS">IN PROGRESS</option>
                      <option value="QUALIFIED">QUALIFIED</option>
                      <option value="CLOSED">CLOSED</option>
                    </select>
                  </div>
                </div>

                {/* Middle Row: Ordered Customer Info (Left) + Compact WhatsApp/Delete Box (Right) */}
                <div className="flex flex-col gap-4 border-t border-[#F1F5F9] pt-3 lg:flex-row lg:items-center lg:justify-between">
                  <dl className="grid flex-1 grid-cols-1 gap-y-1.5 gap-x-6 text-xs sm:grid-cols-2 min-w-0">
                    {lead.service && (
                      <div className="flex items-start gap-2">
                        <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                          <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Service:</span>
                        </dt>
                        <dd className="font-medium text-[#0B1F4D]">
                          {lead.service}
                        </dd>
                      </div>
                    )}

                    {lead.nationality && (
                      <div className="flex items-start gap-2">
                        <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                          <Globe className="h-3.5 w-3.5 text-blue-600" />
                          <span>Country:</span>
                        </dt>
                        <dd className="font-medium text-[#0D1B36]">
                          {lead.nationality}
                        </dd>
                      </div>
                    )}

                    <div className="flex items-start gap-2" dir="ltr">
                      <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>Phone:</span>
                      </dt>
                      <dd className="font-medium text-[#0D1B36]">
                        {lead.phone}
                      </dd>
                    </div>

                    {lead.email && (
                      <div className="flex items-start gap-2" dir="ltr">
                        <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          <span>Email:</span>
                        </dt>
                        <dd className="truncate text-[#0D1B36]">
                          {lead.email}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Compact Action Box for WhatsApp & Delete */}
                  <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-[#EEF2F7] bg-[#F8FAFC] p-2 lg:self-center">
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Hello ${lead.name}, thank you for contacting Business Support and Security regarding ${
                          lead.service || "Saudi company formation"
                        }.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1ebe5d]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>WhatsApp</span>
                    </a>

                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => deleteLead(lead.id)}
                        aria-label="Delete lead"
                        className="rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Full-width Inquiry Message */}
                {lead.message && (
                  <p className="w-full rounded-lg bg-[#F6F8FB] px-3.5 py-2.5 text-xs text-slate-700">
                    <span className="font-semibold text-slate-500">
                      Inquiry:{" "}
                    </span>
                    {lead.message}
                  </p>
                )}

                {/* Moderator / Admin Work Notes */}
                <div className="flex items-center gap-2 pt-0.5">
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
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F4D] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#071535] cursor-pointer"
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
  users,
  isSuperAdmin,
  onRefresh,
  onNotify,
}: {
  appointments: DbAppointment[];
  users: DbTeamUser[];
  isSuperAdmin: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}) {
  const { askConfirm, confirmModal } = useConfirm();
  const updateAppointment = async (
    id: string,
    status: string,
    notes: string,
    assignedTo?: string
  ) => {
    const res = await fetch(`/api/v1/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, notes, assignedTo }),
    });
    if (res.ok) {
      onNotify("Appointment updated.");
      await onRefresh();
    }
  };

  const deleteAppt = async (id: string) => {
    const ok = await askConfirm({
      title: "Delete Appointment",
      message: "Are you sure you want to delete this booking?",
      confirmLabel: "Delete",
    });
    if (!ok) return;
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
      {confirmModal}
      <div>
        <h2 className="text-xl font-extrabold text-[#0B1F4D]">
          Free Consultations &amp; Appointments ({appointments.length})
        </h2>
        <p className="text-xs text-slate-500">
          Manage consultation bookings scheduled via the /book page and assign them to team members.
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
            const assignedUser = users.find((u) => u.id === appt.assigned_to);
            return (
              <div
                key={appt.id}
                className="rounded-2xl border border-[#E3E8F2] bg-white p-5 space-y-3"
              >
                {/* Top Header Row: Name + Badges on left, Assign (1) + Status (2) side-by-side on right (no background card) */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[#0B1F4D]">
                      {appt.client_name}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        appt.status === "CONFIRMED" ||
                        appt.status === "COMPLETED"
                          ? "bg-emerald-50 text-emerald-700"
                          : appt.status === "CANCELLED"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {appt.status}
                    </span>
                    {assignedUser && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B1F4D]">
                        Assigned: {assignedUser.name} ({assignedUser.role})
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isSuperAdmin && (
                      <select
                        value={appt.assigned_to || ""}
                        onChange={(e) =>
                          updateAppointment(
                            appt.id,
                            appt.status,
                            appt.notes || "",
                            e.target.value
                          )
                        }
                        className="rounded-lg border border-[#E3E8F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1F4D]"
                        title="Assign Appointment"
                      >
                        <option value="">Unassigned</option>
                        {users
                          .filter((u) => u.is_active)
                          .map((u) => (
                            <option key={u.id} value={u.id}>
                              Assign: {u.name} ({u.role})
                            </option>
                          ))}
                      </select>
                    )}

                    <select
                      value={appt.status}
                      onChange={(e) =>
                        updateAppointment(
                          appt.id,
                          e.target.value,
                          appt.notes || "",
                          appt.assigned_to
                        )
                      }
                      className="rounded-lg border border-[#E3E8F2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0D1B36]"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </div>
                </div>

                {/* Middle Row: Ordered Customer Info (Left) + Compact WhatsApp/Delete Box (Right) */}
                <div className="flex flex-col gap-4 border-t border-[#F1F5F9] pt-3 lg:flex-row lg:items-center lg:justify-between">
                  <dl className="grid flex-1 grid-cols-1 gap-y-1.5 gap-x-6 text-xs sm:grid-cols-2 min-w-0">
                    <div className="flex items-start gap-2">
                      <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                        <Calendar className="h-3.5 w-3.5 text-[#C81E3A]" />
                        <span>Date:</span>
                      </dt>
                      <dd className="font-semibold text-[#0B1F4D]">
                        {appt.preferred_date}
                      </dd>
                    </div>

                    <div className="flex items-start gap-2">
                      <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                        <Clock className="h-3.5 w-3.5 text-[#0B1F4D]" />
                        <span>Time:</span>
                      </dt>
                      <dd className="text-[#0D1B36]">
                        <span className="font-semibold">{appt.preferred_slot}</span>{" "}
                        <span className="text-[11px] text-slate-500">
                          ({appt.timezone})
                        </span>
                      </dd>
                    </div>

                    <div className="flex items-start gap-2">
                      <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                        <Briefcase className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Service:</span>
                      </dt>
                      <dd className="font-medium text-[#0D1B36]">
                        {appt.service}
                      </dd>
                    </div>

                    <div className="flex items-start gap-2">
                      <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                        <Video className="h-3.5 w-3.5 text-blue-600" />
                        <span>Mode:</span>
                      </dt>
                      <dd className="font-medium text-[#0D1B36]">
                        {appt.meeting_type}
                      </dd>
                    </div>

                    <div className="flex items-start gap-2" dir="ltr">
                      <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>Phone:</span>
                      </dt>
                      <dd className="font-medium text-[#0D1B36]">
                        {appt.phone}
                      </dd>
                    </div>

                    {appt.email && (
                      <div className="flex items-start gap-2" dir="ltr">
                        <dt className="inline-flex items-center gap-1.5 font-semibold text-slate-500 min-w-[74px] shrink-0">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          <span>Email:</span>
                        </dt>
                        <dd className="truncate text-[#0D1B36]">
                          {appt.email}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Compact Action Box for WhatsApp & Delete */}
                  <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-[#EEF2F7] bg-[#F8FAFC] p-2 lg:self-center">
                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Hello ${appt.client_name}, your Saudi Business Consultation is scheduled for ${appt.preferred_date} (${appt.preferred_slot}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1ebe5d]"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>Confirm WA</span>
                    </a>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => deleteAppt(appt.id)}
                        aria-label="Delete booking"
                        className="rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Full-width Note */}
                {appt.notes && (
                  <p className="w-full rounded-lg bg-[#F6F8FB] px-3.5 py-2.5 text-xs text-slate-700">
                    <span className="font-semibold text-slate-500">
                      Note:{" "}
                    </span>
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
