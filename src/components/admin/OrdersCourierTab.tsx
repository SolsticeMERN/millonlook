"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckSquare,
  Download,
  MessageCircle,
  Printer,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { OrderStatus } from "@/lib/db";
import { AdminOrder, AdminStaffMember } from "@/components/admin/types";

interface OrdersCourierTabProps {
  orders: AdminOrder[];
  staffList: AdminStaffMember[];
  steadfastInfo: {
    mode: "live" | "sandbox";
    balance: number | null;
    configured: boolean;
  } | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

const ZONE_LABELS: Record<string, string> = {
  inside_dhaka: "Inside Dhaka",
  sub_dhaka: "Sub Dhaka",
  outside_dhaka: "Outside Dhaka",
};

export function OrdersCourierTab({
  orders,
  staffList,
  steadfastInfo,
  onRefresh,
  onNotify,
}: OrdersCourierTabProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);
  const [bulkSending, setBulkSending] = useState(false);

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.orderStatus !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.toLowerCase().includes(q) ||
      o.courierTrackingCode.toLowerCase().includes(q) ||
      o.courierConsignmentId.toLowerCase().includes(q)
    );
  });

  const eligibleSelectedIds = selectedIds.filter((id) => {
    const o = orders.find((x) => x.id === id);
    return o && !o.courierConsignmentId && o.orderStatus !== "cancelled";
  });

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAllReady = () => {
    const ready = filtered
      .filter((o) => !o.courierConsignmentId && o.orderStatus !== "cancelled")
      .map((o) => o.id);
    setSelectedIds(ready);
  };

  const handleSingleSteadfastTransfer = async (order: AdminOrder) => {
    setBusyOrderId(order.id);
    try {
      const res = await fetch("/api/admin/courier/steadfast/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Steadfast transfer failed", true);
        return;
      }
      onNotify(
        `${order.orderNumber} sent to Steadfast (${data.mode.toUpperCase()}): ${
          data.orders?.[0]?.courierTrackingCode || "Booked"
        }`
      );
      await onRefresh();
    } catch {
      onNotify("Network error transferring to Steadfast.", true);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleBulkSteadfastTransfer = async () => {
    if (eligibleSelectedIds.length === 0) return;
    setBulkSending(true);
    try {
      const res = await fetch("/api/admin/courier/steadfast/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderIds: eligibleSelectedIds }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Bulk Steadfast transfer failed", true);
        return;
      }
      onNotify(data.message || "Parcels transferred to Steadfast.");
      setSelectedIds([]);
      await onRefresh();
    } catch {
      onNotify("Network error during bulk transfer.", true);
    } finally {
      setBulkSending(false);
    }
  };

  const handleSyncSteadfastStatus = async (order: AdminOrder) => {
    setBusyOrderId(order.id);
    try {
      const res = await fetch("/api/admin/courier/steadfast/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Status sync failed", true);
        return;
      }
      onNotify(
        `${order.orderNumber} Steadfast status: ${data.deliveryStatus} (${data.mode})`
      );
      await onRefresh();
    } catch {
      onNotify("Network error syncing Steadfast status.", true);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleUpdateOrder = async (
    orderId: number,
    patch: { orderStatus?: OrderStatus; assignedStaffId?: number | null }
  ) => {
    setBusyOrderId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Failed to update order", true);
        return;
      }
      onNotify("Order updated.");
      await onRefresh();
    } catch {
      onNotify("Failed to update order.", true);
    } finally {
      setBusyOrderId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Steadfast Courier Status & Balance Header */}
      <div className="bg-[#111111] text-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 bg-[#9E121D] flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5 text-white" strokeWidth={1.5} />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="font-editorial text-xl tracking-wide">
                Steadfast Courier Dispatch Hub
              </h3>
              <span
                className={`text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 ${
                  steadfastInfo?.mode === "live"
                    ? "bg-emerald-600 text-white"
                    : "bg-white/15 text-white/90"
                }`}
              >
                {steadfastInfo?.mode === "live"
                  ? "Live Packzy API"
                  : "Sandbox Mode"}
              </span>
            </div>
            <p className="text-[11px] text-white/75 mt-1">
              Transfer single or bulk COD parcels to Steadfast in 1 click, generate consignment tracking codes, and sync delivery statuses.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="border border-white/20 px-4 py-2 text-right">
            <p className="text-[9px] tracking-[0.14em] uppercase text-white/60 flex items-center justify-end gap-1">
              <Wallet className="w-3 h-3" /> Steadfast Balance
            </p>
            <p className="text-sm font-medium mt-0.5">
              {steadfastInfo?.mode === "live" && steadfastInfo.balance !== null
                ? formatPrice(steadfastInfo.balance)
                : "Sandbox (No Live Key)"}
            </p>
          </div>
        </div>
      </div>

      {/* Filters & Bulk Dispatch Toolbar */}
      <div className="bg-white border border-[#E7E3DD] p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {["all", ...ORDER_STATUS_OPTIONS].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`text-[10px] tracking-[0.12em] uppercase px-3 py-1.5 border cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-white text-[#6B6B6B] border-[#E7E3DD] hover:border-[#111111]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-[#6B6B6B] absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order #, Phone, Tracking..."
              className="w-full border border-[#E7E3DD] pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#111111]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E7E3DD]">
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={selectAllReady}
              className="inline-flex items-center gap-1.5 text-[11px] text-[#111111] border border-[#E7E3DD] px-3 py-1.5 hover:border-[#111111] cursor-pointer"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Select All Unbooked Orders</span>
            </button>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-[11px] text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
              >
                Clear ({selectedIds.length})
              </button>
            )}
            <a
              href="/api/admin/export?type=orders"
              className="inline-flex items-center gap-1.5 text-[11px] text-[#111111] border border-[#E7E3DD] px-3 py-1.5 hover:border-[#111111]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </a>
          </div>

          <button
            type="button"
            disabled={eligibleSelectedIds.length === 0 || bulkSending}
            onClick={handleBulkSteadfastTransfer}
            className="bg-[#9E121D] text-white micro-label px-5 py-2.5 hover:bg-[#111111] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {bulkSending
                ? "Transferring..."
                : `Bulk 1-Click Transfer to Steadfast (${eligibleSelectedIds.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#E7E3DD] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[980px]">
          <thead>
            <tr className="border-b border-[#E7E3DD] bg-[#F7F5F2] text-[10px] tracking-[0.14em] uppercase text-[#6B6B6B]">
              <th className="py-3 px-3 w-10">Pick</th>
              <th className="py-3 px-4">Order &amp; Bag(s)</th>
              <th className="py-3 px-4">Customer &amp; BD Address</th>
              <th className="py-3 px-4">COD / Total</th>
              <th className="py-3 px-4">Order Status &amp; Staff</th>
              <th className="py-3 px-4 text-right">1-Click Steadfast Courier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E3DD] text-xs">
            {filtered.map((order) => {
              const booked = Boolean(order.courierConsignmentId);
              const canSend = !booked && order.orderStatus !== "cancelled";
              const checked = selectedIds.includes(order.id);
              const isBusy = busyOrderId === order.id;

              return (
                <tr key={order.id} className="hover:bg-[#F7F5F2]/40 align-top">
                  <td className="py-3.5 px-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!canSend}
                      onChange={() => toggleSelect(order.id)}
                      className="mt-1 accent-[#9E121D] cursor-pointer disabled:opacity-30"
                    />
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-[#111111]">
                      {order.orderNumber}
                    </p>
                    <p className="text-[10px] text-[#6B6B6B] mb-2">
                      {new Date(order.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <div className="space-y-1">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-7 h-8 object-cover border border-[#E7E3DD] bg-[#F7F5F2]"
                          />
                          <span className="text-[11px] text-[#111111]">
                            {item.productName} ({item.colorName}) × {item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 max-w-[260px]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-[#111111]">
                        {order.customerName}
                      </p>
                      {order.riskLevel === "high" ? (
                        <span
                          title={order.riskReasons?.join(", ")}
                          className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-[#9E121D] text-white"
                        >
                          <AlertTriangle className="w-2.5 h-2.5" />
                          High Risk
                        </span>
                      ) : order.riskLevel === "review" ? (
                        <span
                          title={order.riskReasons?.join(", ")}
                          className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-400"
                        >
                          <AlertTriangle className="w-2.5 h-2.5" />
                          Review
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#9E121D] font-medium mt-0.5">
                      {order.customerPhone}
                    </p>
                    <p className="text-[11px] text-[#6B6B6B] mt-1 leading-snug">
                      {order.customerAddress}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="inline-block text-[9px] uppercase tracking-[0.1em] border border-[#E7E3DD] px-1.5 py-0.5 text-[#6B6B6B]">
                        {ZONE_LABELS[order.deliveryZone] || order.deliveryZone}
                      </span>
                      <a
                        href={`https://wa.me/88${order.customerPhone.replace(/\D/g, "").replace(/^88/, "")}?text=${encodeURIComponent(
                          `Assalamu Alaikum ${order.customerName}, thank you for ordering from MILLONLOOK (${order.orderNumber}). Total payable: ${formatPrice(order.codAmount || order.totalAmount)}. Please reply YES to confirm courier dispatch to: ${order.customerAddress}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] text-emerald-800 border border-emerald-700/30 bg-emerald-50 px-2 py-0.5 hover:bg-emerald-700 hover:text-white transition-colors"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                    {order.riskReasons && order.riskReasons.length > 0 && (
                      <p className="text-[10px] text-[#9E121D] mt-1">
                        Risk note: {order.riskReasons.join(" • ")}
                      </p>
                    )}
                    {order.customerNote && (
                      <p className="text-[10px] italic text-[#6B6B6B] mt-1">
                        &ldquo;{order.customerNote}&rdquo;
                      </p>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#111111]">
                      Total: {formatPrice(order.totalAmount)}
                    </p>
                    <p className="text-[11px] text-[#9E121D] font-medium mt-0.5">
                      COD Collect: {formatPrice(order.codAmount)}
                    </p>
                    <p className="text-[10px] text-[#6B6B6B] mt-0.5 uppercase">
                      {order.paymentMethod === "bkash"
                        ? `bKash${order.bkashTrx ? `: ${order.bkashTrx}` : ""}`
                        : "Cash on Delivery"}
                    </p>
                  </td>

                  <td className="py-3.5 px-4 space-y-2">
                    <select
                      disabled={isBusy}
                      value={order.orderStatus}
                      onChange={(e) =>
                        handleUpdateOrder(order.id, {
                          orderStatus: e.target.value as OrderStatus,
                        })
                      }
                      className="w-full border border-[#E7E3DD] bg-white px-2.5 py-1.5 text-[11px] uppercase tracking-wider focus:outline-none focus:border-[#111111]"
                    >
                      {ORDER_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <select
                      disabled={isBusy}
                      value={order.assignedStaffId || ""}
                      onChange={(e) =>
                        handleUpdateOrder(order.id, {
                          assignedStaffId: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                      className="w-full border border-[#E7E3DD] bg-[#F7F5F2] px-2.5 py-1.5 text-[11px] text-[#6B6B6B] focus:outline-none focus:border-[#111111]"
                    >
                      <option value="">Unassigned Staff</option>
                      {staffList.map((s) => (
                        <option key={s.id} value={s.id}>
                          Staff: {s.fullName}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-3.5 px-4 text-right space-y-2">
                    <div className="flex justify-end">
                      <Link
                        href={`/admin/print/${order.id}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 border border-[#E7E3DD] bg-[#F7F5F2] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#111111] hover:border-[#111111]"
                      >
                        <Printer className="w-3 h-3" />
                        <span>Label / Invoice</span>
                      </Link>
                    </div>
                    {booked ? (
                      <div className="space-y-1.5 inline-flex flex-col items-end">
                        <span className="text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 bg-emerald-50 border border-emerald-700/25 text-emerald-800 font-medium">
                          CID: {order.courierConsignmentId}
                        </span>
                        <p className="text-[11px] font-medium text-[#111111]">
                          Track: {order.courierTrackingCode}
                        </p>
                        <p className="text-[10px] uppercase text-[#6B6B6B]">
                          Status: {order.courierStatus || "in_review"}
                        </p>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSyncSteadfastStatus(order)}
                          className="inline-flex items-center gap-1 border border-[#111111] px-2.5 py-1 text-[10px] uppercase tracking-wider hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Sync Status</span>
                        </button>
                      </div>
                    ) : canSend ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSingleSteadfastTransfer(order)}
                        className="bg-[#9E121D] text-white px-4 py-2.5 micro-label hover:bg-[#111111] transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isBusy ? "Sending..." : "1-Click Steadfast"}</span>
                      </button>
                    ) : (
                      <span className="text-[10px] uppercase text-[#6B6B6B]">
                        Cancelled
                      </span>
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
