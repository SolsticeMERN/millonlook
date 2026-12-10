"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Boxes,
  PackageCheck,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { AdminOrder, AdminTabKey, StockMovementRow } from "@/components/admin/types";

interface OverviewTabProps {
  metrics: {
    totalRevenue: number;
    totalProductSales?: number;
    totalCogs?: number;
    totalExpenses?: number;
    netProfit?: number;
    totalOrders: number;
    pendingOrdersCount: number;
    readyForCourierCount: number;
    inTransitCount: number;
    deliveredCount: number;
    highRiskCount?: number;
    totalProducts: number;
    totalStockUnits: number;
    lowStockCount: number;
    totalCustomers: number;
    activeStaffCount: number;
  } | null;
  lowStockVariants: {
    productId: number;
    productName: string;
    variantId: string;
    colorName: string;
    sku: string;
    stockQty: number;
    lowStockThreshold: number;
    image: string;
  }[];
  recentOrders: AdminOrder[];
  recentMovements: StockMovementRow[];
  onSwitchTab: (tab: AdminTabKey) => void;
}

export function OverviewTab({
  metrics,
  lowStockVariants,
  recentOrders,
  recentMovements,
  onSwitchTab,
}: OverviewTabProps) {
  if (!metrics) {
    return (
      <div className="bg-white border border-[#E7E3DD] p-10 text-center text-xs text-[#6B6B6B]">
        Loading live Millonlook atelier telemetry...
      </div>
    );
  }

  const cards = [
    {
      label: "Gross Revenue & Net Profit",
      value: formatPrice(metrics.totalRevenue),
      sub: `Est. Net Profit: ${formatPrice(metrics.netProfit ?? 0)} (${metrics.totalOrders} orders)`,
      icon: Banknote,
      accent: "text-[#111111]",
      tab: "expenses" as AdminTabKey,
    },
    {
      label: "Pending & Ready for Steadfast",
      value: `${metrics.pendingOrdersCount + metrics.readyForCourierCount}`,
      sub: `${metrics.pendingOrdersCount} pending • ${metrics.readyForCourierCount} ready to ship`,
      icon: Truck,
      accent: "text-[#9E121D]",
      tab: "orders" as AdminTabKey,
    },
    {
      label: "Total Stock Inventory",
      value: `${metrics.totalStockUnits} pcs`,
      sub: `${metrics.totalProducts} bags • ${metrics.lowStockCount} low-stock alerts`,
      icon: Boxes,
      accent: metrics.lowStockCount > 0 ? "text-[#9E121D]" : "text-[#111111]",
      tab: "stock" as AdminTabKey,
    },
    {
      label: "Customers & Staff Team",
      value: `${metrics.totalCustomers}`,
      sub: `${metrics.activeStaffCount} active team members`,
      icon: Users,
      accent: "text-[#111111]",
      tab: "customers" as AdminTabKey,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onSwitchTab(card.tab)}
              className="text-left bg-white border border-[#E7E3DD] p-5 hover:border-[#111111] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="micro-label text-[#6B6B6B]">{card.label}</span>
                <Icon className="w-4 h-4 text-[#9E121D]" strokeWidth={1.5} />
              </div>
              <p className={`text-2xl font-editorial font-semibold ${card.accent}`}>
                {card.value}
              </p>
              <p className="text-[11px] text-[#6B6B6B] mt-1">{card.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Dispatch Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-[#E7E3DD] p-4">
        <div className="flex items-center gap-3">
          <ShoppingBag className="w-4 h-4 text-[#9E121D]" strokeWidth={1.5} />
          <div>
            <p className="text-xs font-medium text-[#111111]">
              {metrics.pendingOrdersCount} New Pending
            </p>
            <p className="text-[10px] text-[#6B6B6B]">Needs call verification</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <PackageCheck className="w-4 h-4 text-[#111111]" strokeWidth={1.5} />
          <div>
            <p className="text-xs font-medium text-[#111111]">
              {metrics.readyForCourierCount} Unbooked Parcels
            </p>
            <p className="text-[10px] text-[#6B6B6B]">1-Click Steadfast ready</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Truck className="w-4 h-4 text-[#111111]" strokeWidth={1.5} />
          <div>
            <p className="text-xs font-medium text-[#111111]">
              {metrics.inTransitCount} In Courier Transit
            </p>
            <p className="text-[10px] text-[#6B6B6B]">Booked with Steadfast</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <PackageCheck className="w-4 h-4 text-emerald-700" strokeWidth={1.5} />
          <div>
            <p className="text-xs font-medium text-[#111111]">
              {metrics.deliveredCount} Delivered
            </p>
            <p className="text-[10px] text-[#6B6B6B]">Completed nationwide</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-white border border-[#E7E3DD] p-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DD] mb-4">
            <h3 className="micro-label text-[#111111]">Recent Customer Orders</h3>
            <button
              type="button"
              onClick={() => onSwitchTab("orders")}
              className="text-[11px] text-[#9E121D] hover:text-[#111111] flex items-center gap-1 cursor-pointer"
            >
              <span>Manage &amp; Dispatch</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-[#E7E3DD]">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-medium text-[#111111]">
                    {order.orderNumber} — {order.customerName}
                  </p>
                  <p className="text-[11px] text-[#6B6B6B]">
                    {order.customerPhone} • {order.items.length} item(s) •{" "}
                    {order.paymentMethod.toUpperCase()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-[#111111]">
                    {formatPrice(order.totalAmount)}
                  </p>
                  <span className="inline-block text-[9px] tracking-[0.12em] uppercase px-2 py-0.5 bg-[#F7F5F2] border border-[#E7E3DD] text-[#111111] mt-0.5">
                    {order.courierTrackingCode
                      ? `Steadfast: ${order.courierTrackingCode}`
                      : order.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock & Recent Stock Movements */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E7E3DD] p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DD] mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#9E121D]" strokeWidth={1.5} />
                <h3 className="micro-label text-[#111111]">Low Stock Alerts</h3>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab("stock")}
                className="text-[11px] text-[#9E121D] hover:text-[#111111] cursor-pointer"
              >
                Adjust Stock →
              </button>
            </div>
            {lowStockVariants.length === 0 ? (
              <p className="text-xs text-[#6B6B6B]">
                All handbag variants are above their minimum stock threshold.
              </p>
            ) : (
              <div className="space-y-2.5">
                {lowStockVariants.slice(0, 5).map((v) => (
                  <div
                    key={v.variantId}
                    className="flex items-center justify-between text-xs border border-[#E7E3DD] p-2.5 bg-[#F7F5F2]/60"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={v.image}
                        alt={v.productName}
                        className="w-9 h-9 object-cover bg-white border border-[#E7E3DD]"
                      />
                      <div>
                        <p className="font-medium text-[#111111]">
                          {v.productName} ({v.colorName})
                        </p>
                        <p className="text-[10px] text-[#6B6B6B]">SKU: {v.sku}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#9E121D]">
                      {v.stockQty} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E7E3DD] p-5">
            <h3 className="micro-label text-[#111111] pb-3 border-b border-[#E7E3DD] mb-3">
              Latest Stock Ledger
            </h3>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {recentMovements.slice(0, 6).map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between text-[11px] py-1 border-b border-[#E7E3DD]/50 last:border-0"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-[#111111] truncate">{m.product_name}</p>
                    <p className="text-[10px] text-[#6B6B6B]">
                      {m.reason} • {m.actor_name}
                    </p>
                  </div>
                  <span
                    className={`font-medium shrink-0 ${
                      m.delta >= 0 ? "text-emerald-700" : "text-[#9E121D]"
                    }`}
                  >
                    {m.delta >= 0 ? `+${m.delta}` : m.delta} (={m.new_qty})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
