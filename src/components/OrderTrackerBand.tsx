"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  PackageCheck,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  deliveryZone: string;
  orderStatus: string;
  courierProvider: string | null;
  courierConsignmentId: string | null;
  courierTrackingCode: string | null;
  courierStatus: string | null;
  totalAmount: number;
  codAmount: number;
  paymentMethod: string;
  createdAt: string;
  items: { productName: string; editionLabel: string; quantity: number }[];
}

export function OrderTrackerBand() {
  const { siteSettings } = useStore();
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracked, setTracked] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setTracked(null);
    if (!orderNumber.trim() || !phone.trim()) {
      setError("Enter both your Order ID (e.g. ML-1001) and mobile number.");
      return;
    }

    setLoading(true);
    try {
      const qs = new URLSearchParams({
        orderNumber: orderNumber.trim(),
        phone: phone.trim(),
      });
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found. Please check your details.");
        return;
      }
      setTracked(data.order);
    } catch {
      setError("Unable to reach tracking service right now.");
    } finally {
      setLoading(false);
    }
  };

  const pillars = [
    {
      icon: ShieldCheck,
      title: "Inspect Before Paying",
      desc: "Open your parcel in front of the rider and inspect craftsmanship before Cash on Delivery.",
    },
    {
      icon: Truck,
      title: `Dhaka 24h • Nationwide 48–72h`,
      desc: `Inside Dhaka ${siteSettings.fee_inside_dhaka} ৳ • Sub Dhaka ${siteSettings.fee_sub_dhaka} ৳ • Outside Dhaka ${siteSettings.fee_outside_dhaka} ৳`,
    },
    {
      icon: PackageCheck,
      title: "Steadfast Tracked Dispatch",
      desc: "Every parcel receives a verified Steadfast consignment code with live SMS updates.",
    },
    {
      icon: RefreshCw,
      title: "7-Day Easy Exchange",
      desc: "Seamless color or silhouette swap within 7 days on unused pieces with tags intact.",
    },
  ];

  return (
    <section
      id="track-order"
      className="border-t border-[#E7E3DD] bg-[#FAF9F7] py-16 sm:py-20 px-6 sm:px-10"
    >
      <div className="max-w-[1440px] mx-auto space-y-14">
        {/* 4-Pillar COD Trust Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-b border-[#E7E3DD] pb-12">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex items-start gap-3.5">
                <div className="w-9 h-9 border border-[#E7E3DD] bg-white flex items-center justify-center shrink-0 text-[#9E121D]">
                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="micro-label text-[#111111] mb-1">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[#6B6B6B] leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Order & Steadfast Parcel Tracker */}
        <div className="max-w-3xl mx-auto text-center">
          <p className="micro-label text-[#9E121D] mb-2">
            Bangladesh Parcel Concierge
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-light text-[#111111]">
            Track Your Order Live
          </h2>
          <p className="text-xs text-[#6B6B6B] mt-2 mb-6">
            Check real-time packaging &amp; Steadfast courier status using your Millonlook Order ID and phone number.
          </p>

          <form
            onSubmit={handleTrack}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-left"
          >
            <input
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Order ID (e.g. ML-1001)"
              className="sm:col-span-5 border border-[#E7E3DD] bg-white px-4 py-3 text-xs text-[#111111] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#111111]"
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile Number (e.g. 017XXXXXXXX)"
              className="sm:col-span-4 border border-[#E7E3DD] bg-white px-4 py-3 text-xs text-[#111111] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#111111]"
            />
            <button
              type="submit"
              disabled={loading}
              className="sm:col-span-3 bg-[#111111] text-white micro-label py-3 px-5 hover:bg-[#9E121D] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Search className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>{loading ? "Checking..." : "Track Order"}</span>
            </button>
          </form>

          {error && (
            <p className="mt-4 text-xs text-[#9E121D] bg-white border border-[#9E121D]/25 px-4 py-3">
              {error}
            </p>
          )}

          {tracked && (
            <div className="mt-6 bg-white border border-[#E7E3DD] p-6 text-left space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E3DD] pb-4">
                <div>
                  <p className="micro-label text-[#6B6B6B]">
                    Order {tracked.orderNumber}
                  </p>
                  <p className="font-editorial text-2xl text-[#111111] mt-0.5">
                    {tracked.customerName}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F7F5F2] border border-[#E7E3DD] text-[10px] tracking-[0.12em] uppercase text-[#9E121D] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{tracked.courierStatus || tracked.orderStatus}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#6B6B6B]">
                    Total / COD Due
                  </p>
                  <p className="font-medium text-[#111111] mt-0.5">
                    {formatPrice(tracked.totalAmount)} ({tracked.paymentMethod.toUpperCase()})
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#6B6B6B]">
                    Courier Provider
                  </p>
                  <p className="font-medium text-[#111111] mt-0.5">
                    {tracked.courierProvider || "Preparing Dhaka Dispatch"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#6B6B6B]">
                    Tracking / Consignment
                  </p>
                  <p className="font-mono text-[#111111] mt-0.5">
                    {tracked.courierTrackingCode ||
                      tracked.courierConsignmentId ||
                      "Assigned upon courier pickup"}
                  </p>
                </div>
              </div>

              {tracked.items && tracked.items.length > 0 && (
                <div className="pt-3 border-t border-[#F1EFEA] text-xs text-[#6B6B6B]">
                  {tracked.items.map((item, idx) => (
                    <span key={idx} className="inline-block mr-4">
                      {item.quantity} × {item.productName} ({item.editionLabel})
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
