"use client";

import React, { useState } from "react";
import { Plus, Tag, Trash2, X } from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { AdminCoupon } from "@/components/admin/types";

interface CouponsTabProps {
  coupons: AdminCoupon[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function CouponsTab({
  coupons,
  onRefresh,
  onNotify,
}: CouponsTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("0");
  const [maxUses, setMaxUses] = useState("");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount || 0),
          maxUses: maxUses ? Number(maxUses) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Could not create promo code.", true);
        return;
      }
      onNotify(`Promo code ${code.toUpperCase()} is now active.`);
      setModalOpen(false);
      setCode("");
      setMaxUses("");
      await onRefresh();
    } catch {
      onNotify("Network error creating promo code.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (c: AdminCoupon) => {
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    if (!res.ok) {
      onNotify("Failed to update promo code.", true);
      return;
    }
    onNotify(c.isActive ? `${c.code} paused.` : `${c.code} activated.`);
    await onRefresh();
  };

  const handleDelete = async (c: AdminCoupon) => {
    if (!confirm(`Delete promo code "${c.code}"?`)) return;
    const res = await fetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" });
    if (!res.ok) {
      onNotify("Failed to delete promo code.", true);
      return;
    }
    onNotify(`${c.code} deleted.`);
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E7E3DD] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#6B6B6B]">
          <Tag className="w-4 h-4 text-[#9E121D]" />
          <span>
            Active promo codes work automatically at `/checkout` (percentage % or flat ৳ discount).
          </span>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="bg-[#9E121D] text-white micro-label px-5 py-3 hover:bg-[#111111] transition-colors inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Promo Code</span>
        </button>
      </div>

      <div className="bg-white border border-[#E7E3DD] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-[#E7E3DD] bg-[#F7F5F2] text-[10px] tracking-[0.14em] uppercase text-[#6B6B6B]">
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Discount</th>
              <th className="py-3 px-4">Min Spend</th>
              <th className="py-3 px-4">Usage</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E3DD] text-xs">
            {coupons.map((c) => (
              <tr key={c.id} className="hover:bg-[#F7F5F2]/40">
                <td className="py-3.5 px-4 font-mono font-semibold text-[#111111]">
                  {c.code}
                </td>
                <td className="py-3.5 px-4 font-medium text-[#9E121D]">
                  {c.discountType === "fixed"
                    ? `${formatPrice(c.discountValue)} off`
                    : `${c.discountValue}% off`}
                </td>
                <td className="py-3.5 px-4 text-[#6B6B6B]">
                  {c.minOrderAmount > 0 ? formatPrice(c.minOrderAmount) : "No minimum"}
                </td>
                <td className="py-3.5 px-4 text-[#111111]">
                  {c.usageCount} {c.maxUses ? `/ ${c.maxUses}` : "used"}
                </td>
                <td className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => handleToggle(c)}
                    className={`text-[10px] uppercase tracking-wider px-2.5 py-1 border cursor-pointer ${
                      c.isActive
                        ? "border-emerald-700/30 bg-emerald-50 text-emerald-800"
                        : "border-[#E7E3DD] bg-[#F7F5F2] text-[#6B6B6B]"
                    }`}
                  >
                    {c.isActive ? "Active" : "Paused"}
                  </button>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
                    className="p-1.5 border border-[#E7E3DD] text-[#9E121D] hover:border-[#9E121D] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
              New Checkout Promo Code
            </h3>
            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Promo Code * (e.g. EID15, VIP500)
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="EID15"
                  className="w-full border border-[#E7E3DD] px-3 py-2.5 font-mono uppercase"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Type
                  </label>
                  <select
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(e.target.value as "percent" | "fixed")
                    }
                    className="w-full border border-[#E7E3DD] bg-white px-3 py-2.5"
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Flat Amount (৳)</option>
                  </select>
                </div>
                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Value *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full border border-[#E7E3DD] px-3 py-2.5"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Min Order (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(e.target.value)}
                    className="w-full border border-[#E7E3DD] px-3 py-2.5"
                  />
                </div>
                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Max Uses (Optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    placeholder="Unlimited"
                    className="w-full border border-[#E7E3DD] px-3 py-2.5"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#111111] text-white micro-label py-3.5 hover:bg-[#9E121D] transition-colors cursor-pointer"
              >
                {saving ? "Saving..." : "Publish Promo Code"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
