"use client";

import React, { useState } from "react";
import { Download, Pencil, Search, UserCheck } from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { AdminCustomer } from "@/components/admin/types";

interface CustomersTabProps {
  customers: AdminCustomer[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function CustomersTab({
  customers,
  onRefresh,
  onNotify,
}: CustomersTabProps) {
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [tagsDraft, setTagsDraft] = useState("");

  const startEdit = (c: AdminCustomer) => {
    setEditingId(c.id);
    setNotesDraft(c.notes || "");
    setTagsDraft(c.tags || "");
  };

  const saveEdit = async (id: number) => {
    const res = await fetch(`/api/admin/customers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: notesDraft, tags: tagsDraft }),
    });
    if (!res.ok) {
      onNotify("Could not update customer profile.", true);
      return;
    }
    setEditingId(null);
    onNotify("Customer CRM note & tags saved.");
    await onRefresh();
  };

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q) ||
      c.tags.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E7E3DD] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#6B6B6B] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, phone (017...), address, or tag..."
            className="w-full border border-[#E7E3DD] pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#111111]"
          />
        </div>
        <div className="flex items-center gap-3 text-xs text-[#6B6B6B]">
          <div className="flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-[#9E121D]" />
            <span>{filtered.length} Registered Buyers</span>
          </div>
          <a
            href="/api/admin/export?type=customers"
            className="inline-flex items-center gap-1.5 text-[11px] text-[#111111] border border-[#E7E3DD] px-3 py-1.5 hover:border-[#111111]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      <div className="bg-white border border-[#E7E3DD] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-[#E7E3DD] bg-[#F7F5F2] text-[10px] tracking-[0.14em] uppercase text-[#6B6B6B]">
              <th className="py-3 px-4">Customer &amp; Phone</th>
              <th className="py-3 px-4">Delivery Address</th>
              <th className="py-3 px-4">Orders &amp; LTV</th>
              <th className="py-3 px-4">CRM Tags &amp; Notes</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E3DD] text-xs">
            {filtered.map((c) => {
              const isEditing = editingId === c.id;
              return (
                <tr key={c.id} className="hover:bg-[#F7F5F2]/40 align-top">
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#111111]">{c.fullName}</p>
                    <p className="text-[11px] text-[#9E121D] font-medium">
                      {c.phone}
                    </p>
                    {c.email && (
                      <p className="text-[10px] text-[#6B6B6B]">{c.email}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 max-w-[260px]">
                    <p className="text-[11px] text-[#111111] leading-snug">
                      {c.address}
                    </p>
                    <p className="text-[10px] uppercase text-[#6B6B6B] mt-1">
                      Zone: {c.zone.replace("_", " ")}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#111111]">
                      {formatPrice(c.totalSpent)}
                    </p>
                    <p className="text-[11px] text-[#6B6B6B]">
                      {c.totalOrders} order(s)
                    </p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[260px]">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={tagsDraft}
                          onChange={(e) => setTagsDraft(e.target.value)}
                          placeholder="Tags: VIP,Repeat,COD Verified"
                          className="w-full border border-[#E7E3DD] px-2.5 py-1.5 text-[11px]"
                        />
                        <input
                          type="text"
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          placeholder="Internal customer note..."
                          className="w-full border border-[#E7E3DD] px-2.5 py-1.5 text-[11px]"
                        />
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap gap-1 mb-1">
                          {c.tags
                            .split(",")
                            .filter(Boolean)
                            .map((t) => (
                              <span
                                key={t}
                                className="text-[9px] uppercase tracking-[0.1em] px-2 py-0.5 bg-[#F7F5F2] border border-[#E7E3DD] text-[#111111]"
                              >
                                {t.trim()}
                              </span>
                            ))}
                        </div>
                        <p className="text-[11px] text-[#6B6B6B]">
                          {c.notes || "—"}
                        </p>
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {isEditing ? (
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => saveEdit(c.id)}
                          className="bg-[#111111] text-white px-3 py-1.5 text-[10px] uppercase tracking-wider cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="border border-[#E7E3DD] px-3 py-1.5 text-[10px] uppercase tracking-wider cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        className="inline-flex items-center gap-1 border border-[#E7E3DD] px-3 py-1.5 text-[10px] uppercase tracking-wider hover:border-[#111111] cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Note / Tag</span>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
