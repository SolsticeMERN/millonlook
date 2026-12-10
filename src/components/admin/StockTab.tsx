"use client";

import React, { useState } from "react";
import { AlertTriangle, Minus, Plus, Search } from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { StockMovementRow, StockRow } from "@/components/admin/types";

interface StockTabProps {
  items: StockRow[];
  movements: StockMovementRow[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function StockTab({
  items,
  movements,
  onRefresh,
  onNotify,
}: StockTabProps) {
  const [search, setSearch] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const adjustStock = async (
    variantId: string,
    nextQty: number,
    reason: string
  ) => {
    setBusyId(variantId);
    try {
      const res = await fetch("/api/admin/stock", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId,
          stockQty: Math.max(0, nextQty),
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to update stock", true);
        return;
      }
      onNotify("Stock updated.");
      await onRefresh();
    } catch {
      onNotify("Network error adjusting stock.", true);
    } finally {
      setBusyId(null);
    }
  };

  const filtered = items.filter((item) => {
    if (onlyLow && item.stockQty > item.lowStockThreshold) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.productName.toLowerCase().includes(q) ||
      item.colorName.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.brandLine.toLowerCase().includes(q)
    );
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <div className="xl:col-span-8 space-y-4">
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
              placeholder="Search SKU, bag name, color, or brand..."
              className="w-full border border-[#E7E3DD] pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#111111]"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={onlyLow}
              onChange={(e) => setOnlyLow(e.target.checked)}
              className="accent-[#9E121D]"
            />
            <AlertTriangle className="w-3.5 h-3.5 text-[#9E121D]" />
            <span>Show Low / Out of Stock Only</span>
          </label>
        </div>

        <div className="bg-white border border-[#E7E3DD] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[660px]">
            <thead>
              <tr className="border-b border-[#E7E3DD] bg-[#F7F5F2] text-[10px] tracking-[0.14em] uppercase text-[#6B6B6B]">
                <th className="py-3 px-4">SKU &amp; Variant</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4 text-right">Quick Restock / Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E3DD] text-xs">
              {filtered.map((item) => {
                const isLow = item.stockQty <= item.lowStockThreshold;
                const isOut = item.stockQty === 0;
                return (
                  <tr key={item.variantId} className="hover:bg-[#F7F5F2]/40">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-10 h-12 object-cover border border-[#E7E3DD] bg-[#F7F5F2]"
                        />
                        <div>
                          <p className="font-medium text-[#111111]">
                            {item.productName} — {item.colorName}
                          </p>
                          <p className="text-[10px] text-[#6B6B6B]">
                            SKU: {item.sku} • {item.brandLine}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#111111]">
                      {formatPrice(item.price)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 text-[11px] font-medium border ${
                          isOut
                            ? "border-[#9E121D] bg-[#9E121D]/10 text-[#9E121D]"
                            : isLow
                              ? "border-amber-600/30 bg-amber-50 text-amber-800"
                              : "border-emerald-700/30 bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        {item.stockQty} pcs {isOut ? "(OUT)" : isLow ? "(LOW)" : ""}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === item.variantId || item.stockQty <= 0}
                          onClick={() =>
                            adjustStock(
                              item.variantId,
                              item.stockQty - 1,
                              "manual_adjust"
                            )
                          }
                          className="w-7 h-7 border border-[#E7E3DD] flex items-center justify-center hover:border-[#111111] cursor-pointer disabled:opacity-40"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.variantId}
                          onClick={() =>
                            adjustStock(
                              item.variantId,
                              item.stockQty + 1,
                              "restock"
                            )
                          }
                          className="w-7 h-7 border border-[#E7E3DD] flex items-center justify-center hover:border-[#111111] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.variantId}
                          onClick={() =>
                            adjustStock(
                              item.variantId,
                              item.stockQty + 5,
                              "restock"
                            )
                          }
                          className="px-2.5 h-7 border border-[#111111] text-[10px] tracking-[0.1em] uppercase hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                        >
                          +5 pcs
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.variantId}
                          onClick={() =>
                            adjustStock(
                              item.variantId,
                              item.stockQty + 10,
                              "restock"
                            )
                          }
                          className="px-2.5 h-7 bg-[#F7F5F2] border border-[#E7E3DD] text-[10px] tracking-[0.1em] uppercase hover:border-[#111111] cursor-pointer"
                        >
                          +10
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Ledger */}
      <div className="xl:col-span-4 bg-white border border-[#E7E3DD] p-5 h-fit">
        <h3 className="micro-label text-[#111111] pb-3 border-b border-[#E7E3DD] mb-4">
          Stock Movement Audit Trail
        </h3>
        <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
          {movements.map((m) => (
            <div
              key={m.id}
              className="border border-[#E7E3DD] p-3 text-xs flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="font-medium text-[#111111] truncate">
                  {m.product_name}
                </p>
                <p className="text-[10px] text-[#6B6B6B] mt-0.5">
                  {m.reason} • by {m.actor_name}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`font-semibold ${
                    m.delta >= 0 ? "text-emerald-700" : "text-[#9E121D]"
                  }`}
                >
                  {m.delta >= 0 ? `+${m.delta}` : m.delta}
                </span>
                <p className="text-[10px] text-[#6B6B6B]">Stock: {m.new_qty}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
