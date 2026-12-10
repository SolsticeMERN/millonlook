"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Printer, Tag } from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { MillonlookLogo } from "@/components/MillonlookLogo";
import { AdminOrder } from "@/components/admin/types";

interface PrintOrderClientProps {
  order: AdminOrder;
}

const ZONE_LABELS: Record<string, string> = {
  inside_dhaka: "Inside Dhaka",
  sub_dhaka: "Sub Dhaka",
  outside_dhaka: "Outside Dhaka",
};

export function PrintOrderClient({ order }: PrintOrderClientProps) {
  const [mode, setMode] = useState<"label" | "invoice">("label");

  return (
    <div className="min-h-screen bg-[#F7F5F2] py-6 px-4 print:bg-white print:p-0">
      {/* Print Toolbar (hidden in actual print) */}
      <div className="max-w-3xl mx-auto mb-6 bg-white border border-[#E7E3DD] p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-[#6B6B6B] hover:text-[#111111]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin</span>
          </Link>
          <span className="text-[#E7E3DD]">|</span>
          <div className="inline-flex border border-[#E7E3DD]">
            <button
              type="button"
              onClick={() => setMode("label")}
              className={`px-3 py-1.5 text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer ${
                mode === "label"
                  ? "bg-[#111111] text-white"
                  : "bg-white text-[#6B6B6B]"
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>4×6 Courier Label</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("invoice")}
              className={`px-3 py-1.5 text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer ${
                mode === "invoice"
                  ? "bg-[#111111] text-white"
                  : "bg-white text-[#6B6B6B]"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Customer Invoice</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="bg-[#9E121D] text-white micro-label px-5 py-2.5 hover:bg-[#111111] transition-colors inline-flex items-center gap-2 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* Mode 1: Thermal 4x6 Steadfast Parcel Sticker */}
      {mode === "label" ? (
        <div className="max-w-[420px] mx-auto bg-white border-2 border-[#111111] p-6 text-[#111111] print:border-2 print:mx-auto">
          <div className="flex items-center justify-between pb-3 border-b-2 border-[#111111]">
            <div>
              <MillonlookLogo tone="dark" className="h-6 w-auto" />
              <p className="text-[9px] uppercase tracking-[0.16em] text-[#6B6B6B] mt-1">
                Dhaka Dispatch • Fashion • Style • You
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-widest text-[#6B6B6B]">
                Invoice
              </p>
              <p className="text-base font-bold">{order.orderNumber}</p>
            </div>
          </div>

          <div className="py-3 border-b border-[#111111] flex items-center justify-between text-xs">
            <div>
              <p className="text-[9px] uppercase tracking-wider text-[#6B6B6B]">
                Courier Partner
              </p>
              <p className="font-bold uppercase">
                {order.courierProvider || "Steadfast Courier"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-wider text-[#6B6B6B]">
                Tracking / CID
              </p>
              <p className="font-mono font-bold text-xs">
                {order.courierTrackingCode || order.courierConsignmentId || "PENDING"}
              </p>
            </div>
          </div>

          <div className="py-4 border-b border-[#111111] space-y-1">
            <p className="text-[9px] uppercase tracking-wider text-[#6B6B6B]">
              Deliver To ({ZONE_LABELS[order.deliveryZone] || order.deliveryZone})
            </p>
            <p className="text-base font-bold">{order.customerName}</p>
            <p className="text-sm font-bold text-[#9E121D]">
              Tel: {order.customerPhone}
            </p>
            <p className="text-xs leading-snug pt-1">{order.customerAddress}</p>
          </div>

          <div className="py-3 border-b-2 border-[#111111]">
            <p className="text-[9px] uppercase tracking-wider text-[#6B6B6B] mb-1.5">
              Parcel Contents ({order.items.reduce((s, i) => s + i.quantity, 0)} pcs)
            </p>
            <ul className="space-y-1 text-xs">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between">
                  <span className="font-medium">
                    {item.productName} ({item.colorName}) × {item.quantity}
                  </span>
                </li>
              ))}
            </ul>
            {order.customerNote && (
              <p className="text-[11px] italic text-[#6B6B6B] mt-2">
                Note: {order.customerNote}
              </p>
            )}
          </div>

          <div className="pt-4 flex items-center justify-between">
            <div>
              <p className="text-[9px] uppercase tracking-wider text-[#6B6B6B]">
                Cash to Collect (COD)
              </p>
              <p className="text-2xl font-bold tracking-tight">
                {order.codAmount > 0
                  ? formatPrice(order.codAmount)
                  : "PAID (0 ৳)"}
              </p>
            </div>
            <div className="text-right text-[10px] text-[#6B6B6B]">
              <p>{new Date(order.createdAt).toLocaleDateString("en-GB")}</p>
              <p className="uppercase font-medium text-[#111111]">
                Handle with care
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Mode 2: Full Customer Atelier Invoice */
        <div className="max-w-2xl mx-auto bg-white border border-[#E7E3DD] p-8 sm:p-10 text-[#111111] print:border-0">
          <div className="flex items-start justify-between pb-6 border-b border-[#E7E3DD]">
            <div>
              <MillonlookLogo tone="dark" showTagline className="h-8 w-auto" />
              <p className="text-xs text-[#6B6B6B] mt-3">
                Millonlook Bangladesh • Curated Luxury Handbags
              </p>
            </div>
            <div className="text-right text-xs">
              <p className="micro-label text-[#9E121D]">Official Invoice</p>
              <p className="text-lg font-semibold mt-1">{order.orderNumber}</p>
              <p className="text-[#6B6B6B]">
                {new Date(order.createdAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 py-6 border-b border-[#E7E3DD] text-xs">
            <div>
              <p className="micro-label text-[#6B6B6B] mb-1.5">Billed &amp; Shipped To</p>
              <p className="font-semibold text-sm">{order.customerName}</p>
              <p className="text-[#9E121D] font-medium mt-0.5">
                {order.customerPhone}
              </p>
              <p className="text-[#6B6B6B] mt-1 leading-relaxed">
                {order.customerAddress}
              </p>
            </div>
            <div className="text-right">
              <p className="micro-label text-[#6B6B6B] mb-1.5">Dispatch Summary</p>
              <p>Zone: {ZONE_LABELS[order.deliveryZone] || order.deliveryZone}</p>
              <p className="mt-0.5">
                Payment:{" "}
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : `bKash${order.bkashTrx ? ` (${order.bkashTrx})` : ""}`}
              </p>
              {order.courierTrackingCode && (
                <p className="mt-0.5 font-medium">
                  Steadfast: {order.courierTrackingCode}
                </p>
              )}
            </div>
          </div>

          <table className="w-full text-left text-xs my-6 border-collapse">
            <thead>
              <tr className="border-b border-[#111111] text-[10px] uppercase tracking-wider text-[#6B6B6B]">
                <th className="py-2.5">Item</th>
                <th className="py-2.5 text-center">Qty</th>
                <th className="py-2.5 text-right">Unit Price</th>
                <th className="py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E3DD]">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3">
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-[11px] text-[#6B6B6B]">
                      {item.colorName} — {item.editionLabel}
                    </p>
                  </td>
                  <td className="py-3 text-center">{item.quantity}</td>
                  <td className="py-3 text-right">{formatPrice(item.unitPrice)}</td>
                  <td className="py-3 text-right font-medium">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-[#E7E3DD] pt-4 space-y-1.5 text-xs max-w-xs ml-auto">
            <div className="flex justify-between text-[#6B6B6B]">
              <span>Subtotal</span>
              <span className="text-[#111111]">{formatPrice(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#9E121D]">
                <span>Promo ({order.promoCode})</span>
                <span>−{formatPrice(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6B6B6B]">
              <span>Courier Delivery</span>
              <span className="text-[#111111]">{formatPrice(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#111111] text-sm font-semibold">
              <span>
                {order.codAmount > 0 ? "Payable on Delivery" : "Total Paid"}
              </span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>

          <p className="mt-10 pt-5 border-t border-[#E7E3DD] text-center text-[11px] text-[#6B6B6B]">
            Thank you for choosing Millonlook. Inspect your piece upon courier arrival inside its signature dust bag.
          </p>
        </div>
      )}
    </div>
  );
}
