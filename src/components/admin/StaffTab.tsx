"use client";

import React, { useState } from "react";
import { Shield, UserPlus, X } from "lucide-react";
import { StaffRole } from "@/lib/db";
import { AdminStaffMember } from "@/components/admin/types";

interface StaffTabProps {
  staffList: AdminStaffMember[];
  currentStaffId: number;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const ROLE_OPTIONS: { value: StaffRole; label: string; desc: string }[] = [
  {
    value: "owner",
    label: "Owner (Full Access)",
    desc: "All sections including Staff & Settings",
  },
  {
    value: "manager",
    label: "Operations Manager",
    desc: "Products, Stock, Orders, Steadfast, Customers & Site Settings",
  },
  {
    value: "order_courier",
    label: "Order & Courier Staff",
    desc: "Orders, 1-Click Steadfast Parcel Transfer & Customers",
  },
  {
    value: "inventory",
    label: "Inventory & Product Staff",
    desc: "Upload Products & Adjust Stock Quantities",
  },
];

export function StaffTab({
  staffList,
  currentStaffId,
  onRefresh,
  onNotify,
}: StaffTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<StaffRole>("order_courier");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, role, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Could not create staff account.", true);
        return;
      }
      onNotify(`${fullName} added to Millonlook team.`);
      setModalOpen(false);
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
      await onRefresh();
    } catch {
      onNotify("Network error adding staff.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStaff = async (
    member: AdminStaffMember,
    patch: { role?: StaffRole; isActive?: boolean; newPassword?: string }
  ) => {
    const res = await fetch(`/api/admin/staff/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || "Could not update staff member.", true);
      return;
    }
    onNotify(`Updated ${member.fullName}.`);
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E7E3DD] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-[#6B6B6B]">
          <Shield className="w-4 h-4 text-[#9E121D]" />
          <span>
            Role-based access controls which team members can send parcels, edit stock, or change Steadfast keys.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="bg-[#111111] text-white micro-label px-5 py-3 hover:bg-[#9E121D] transition-colors inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Staff Member</span>
        </button>
      </div>

      <div className="bg-white border border-[#E7E3DD] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-[#E7E3DD] bg-[#F7F5F2] text-[10px] tracking-[0.14em] uppercase text-[#6B6B6B]">
              <th className="py-3 px-4">Team Member</th>
              <th className="py-3 px-4">Role Permission</th>
              <th className="py-3 px-4">Last Login</th>
              <th className="py-3 px-4">Account Status</th>
              <th className="py-3 px-4 text-right">Reset Password</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E3DD] text-xs">
            {staffList.map((member) => {
              const isSelf = member.id === currentStaffId;
              return (
                <tr key={member.id} className="hover:bg-[#F7F5F2]/40">
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#111111]">
                      {member.fullName}{" "}
                      {isSelf && (
                        <span className="ml-1 text-[9px] uppercase px-1.5 py-0.5 bg-[#9E121D]/10 text-[#9E121D]">
                          You
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-[#6B6B6B]">
                      {member.email} • {member.phone || "No phone"}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={member.role}
                      disabled={isSelf}
                      onChange={(e) =>
                        handleUpdateStaff(member, {
                          role: e.target.value as StaffRole,
                        })
                      }
                      className="border border-[#E7E3DD] bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#111111] disabled:opacity-60"
                    >
                      {ROLE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-4 text-[11px] text-[#6B6B6B]">
                    {member.lastLoginAt
                      ? new Date(member.lastLoginAt).toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Never logged in"}
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() =>
                        handleUpdateStaff(member, { isActive: !member.isActive })
                      }
                      className={`text-[10px] tracking-[0.12em] uppercase px-2.5 py-1 border cursor-pointer disabled:opacity-50 ${
                        member.isActive
                          ? "border-emerald-700/30 bg-emerald-50 text-emerald-800"
                          : "border-[#9E121D]/30 bg-[#9E121D]/5 text-[#9E121D]"
                      }`}
                    >
                      {member.isActive ? "Active" : "Deactivated"}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        const pw = prompt(
                          `Enter new password (min 8 chars) for ${member.fullName}:`
                        );
                        if (pw && pw.length >= 8) {
                          void handleUpdateStaff(member, { newPassword: pw });
                        } else if (pw) {
                          onNotify("Password must be at least 8 characters.", true);
                        }
                      }}
                      className="border border-[#E7E3DD] px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-[#111111] cursor-pointer"
                    >
                      Set Password
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Staff Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white border border-[#E7E3DD] w-full max-w-md p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 p-1 text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-editorial text-2xl text-[#111111] mb-4">
              Add Millonlook Staff Member
            </h3>
            <form onSubmit={handleAddStaff} className="space-y-4 text-xs">
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ayesha Siddika"
                  className="w-full border border-[#E7E3DD] px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Login Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ayesha@millonlook.com"
                  className="w-full border border-[#E7E3DD] px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full border border-[#E7E3DD] px-3 py-2.5"
                />
              </div>
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Assigned Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as StaffRole)}
                  className="w-full border border-[#E7E3DD] bg-white px-3 py-2.5"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Initial Password * (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-[#E7E3DD] px-3 py-2.5"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#111111] text-white micro-label py-3.5 hover:bg-[#9E121D] transition-colors cursor-pointer"
              >
                {saving ? "Creating Account..." : "Create Staff Account"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
