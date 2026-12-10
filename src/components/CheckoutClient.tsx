"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Banknote,
  Check,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  DELIVERY_ZONES,
  DeliveryZoneId,
  formatPrice,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { MillonlookLogo } from "@/components/MillonlookLogo";

interface ConfirmedBDOrder {
  orderNumber: string;
  fullName: string;
  phone: string;
  address: string;
  zone: DeliveryZoneId;
  deliveryFee: number;
  paymentMethod: "cod" | "bkash";
  note: string;
  total: number;
  items: {
    variantId: string;
    name: string;
    editionLabel: string;
    quantity: number;
    price: number;
    image: string;
  }[];
}

export function CheckoutClient() {
  const { cart, cartSubtotal, clearCart, siteSettings, refreshCatalog } = useStore();

  // Bangladesh-focused checkout fields (Name, Phone, Address)
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState<DeliveryZoneId>("inside_dhaka");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bkash">("cod");
  const [bkashTrx, setBkashTrx] = useState("");
  const [orderNote, setOrderNote] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] =
    useState<ConfirmedBDOrder | null>(null);

  const liveZones = {
    inside_dhaka: {
      ...DELIVERY_ZONES.inside_dhaka,
      fee: siteSettings.fee_inside_dhaka ?? DELIVERY_ZONES.inside_dhaka.fee,
    },
    sub_dhaka: {
      ...DELIVERY_ZONES.sub_dhaka,
      fee: siteSettings.fee_sub_dhaka ?? DELIVERY_ZONES.sub_dhaka.fee,
    },
    outside_dhaka: {
      ...DELIVERY_ZONES.outside_dhaka,
      fee: siteSettings.fee_outside_dhaka ?? DELIVERY_ZONES.outside_dhaka.fee,
    },
  };

  const selectedZone = liveZones[zone];
  const finalTotal = Math.max(0, cartSubtotal - discountAmount) + selectedZone.fee;

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (data.valid) {
        setAppliedPromo(data.code);
        setDiscountAmount(Number(data.discountAmount || 0));
        setPromoFeedback(data.message);
      } else {
        setAppliedPromo(null);
        setDiscountAmount(0);
        setPromoFeedback(data.message || "Promo code not recognized.");
      }
    } catch {
      setPromoFeedback("Could not validate promo code right now.");
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanedPhone = phone.replace(/[\s\-+]/g, "");
    if (!fullName.trim()) {
      setFormError("Please enter your full name.");
      return;
    }
    if (cleanedPhone.length < 10) {
      setFormError(
        "Please enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX)."
      );
      return;
    }
    if (!address.trim() || address.trim().length < 6) {
      setFormError(
        "Please enter your full delivery address (House, Road, Area, District)."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          zone,
          paymentMethod,
          bkashTrx: bkashTrx.trim(),
          promoCode: appliedPromo || "",
          customerNote: orderNote.trim(),
          items: cart.map((item) => ({
            productSlug: item.productSlug,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Could not place your order. Please try again.");
        setSubmitting(false);
        return;
      }

      const created = data.order;
      const snapshot: ConfirmedBDOrder = {
        orderNumber: created.orderNumber,
        fullName: created.customerName,
        phone: created.customerPhone,
        address: created.customerAddress,
        zone: created.deliveryZone,
        deliveryFee: created.deliveryFee,
        paymentMethod: created.paymentMethod,
        note: created.customerNote || "",
        total: created.totalAmount,
        items: (created.items || []).map(
          (i: {
            variantId: string;
            productName: string;
            editionLabel: string;
            quantity: number;
            unitPrice: number;
            image: string;
          }) => ({
            variantId: i.variantId,
            name: i.productName,
            editionLabel: i.editionLabel,
            quantity: i.quantity,
            price: i.unitPrice,
            image: i.image,
          })
        ),
      };

      setConfirmedOrder(snapshot);
      if (typeof window !== "undefined") {
        window.fbq?.("track", "Purchase", {
          value: snapshot.total,
          currency: "BDT",
          content_ids: snapshot.items.map((i) => i.variantId),
          content_type: "product",
        });
        window.gtag?.("event", "purchase", {
          transaction_id: snapshot.orderNumber,
          value: snapshot.total,
          shipping: snapshot.deliveryFee,
          currency: "BDT",
          items: snapshot.items.map((i) => ({
            item_id: i.variantId,
            item_name: i.name,
            item_variant: i.editionLabel,
            price: i.price,
            quantity: i.quantity,
          })),
        });
      }
      clearCart();
      void refreshCatalog();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  /* 1. Order Confirmed State */
  if (confirmedOrder) {
    const confirmedZone = DELIVERY_ZONES[confirmedOrder.zone];
    return (
      <div className="bg-white min-h-[75vh] py-16 sm:py-24 px-6">
        <div className="max-w-2xl mx-auto border border-[#E7E3DD] p-8 sm:p-14 bg-[#F7F5F2]/50">
          <div className="flex flex-col items-center text-center pb-8 border-b border-[#E7E3DD]">
            <div className="w-12 h-12 rounded-full bg-[#111111] text-white flex items-center justify-center mb-5">
              <Check className="w-5 h-5" strokeWidth={1.6} />
            </div>
            <p className="micro-label text-[#9E121D] mb-2">
              Order Received — Bangladesh Dispatch
            </p>
            <h1 className="font-editorial text-4xl font-light text-[#111111]">
              Thank you, {confirmedOrder.fullName}
            </h1>
            <p className="text-xs text-[#6B6B6B] mt-3 leading-relaxed max-w-md">
              Order reference{" "}
              <span className="text-[#111111] font-medium">
                {confirmedOrder.orderNumber}
              </span>{" "}
              is confirmed. Our Dhaka atelier team will call{" "}
              <span className="text-[#111111] font-medium">
                {confirmedOrder.phone}
              </span>{" "}
              shortly before courier dispatch.
            </p>
          </div>

          <div className="py-6 border-b border-[#E7E3DD] grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <p className="micro-label text-[#6B6B6B] mb-1.5">
                Delivery Address
              </p>
              <p className="text-[#111111] leading-relaxed">
                {confirmedOrder.address}
              </p>
              <p className="text-[#6B6B6B] mt-1">
                {confirmedZone.label} ({formatPrice(confirmedOrder.deliveryFee)})
              </p>
            </div>
            <div>
              <p className="micro-label text-[#6B6B6B] mb-1.5">
                Payment Method
              </p>
              <p className="text-[#111111] font-medium">
                {confirmedOrder.paymentMethod === "cod"
                  ? "Cash on Delivery (Pay at Doorstep)"
                  : "bKash / Nagad Mobile Wallet"}
              </p>
              {confirmedOrder.note && (
                <p className="text-[#6B6B6B] italic mt-2">
                  Note: &ldquo;{confirmedOrder.note}&rdquo;
                </p>
              )}
            </div>
          </div>

          <ul className="divide-y divide-[#E7E3DD] py-4">
            {confirmedOrder.items.map((item) => (
              <li
                key={item.variantId}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-16 bg-[#F7F5F2] overflow-hidden shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-xs tracking-[0.12em] uppercase text-[#111111] font-medium">
                      {item.name} × {item.quantity}
                    </p>
                    <p className="text-[10px] tracking-[0.08em] uppercase text-[#6B6B6B]">
                      {item.editionLabel}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-[#111111]">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#E7E3DD] space-y-2 text-xs">
            <div className="flex justify-between text-[#6B6B6B]">
              <span>Delivery ({confirmedZone.label})</span>
              <span className="text-[#111111]">
                {formatPrice(confirmedOrder.deliveryFee)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#E7E3DD]">
              <span className="micro-label text-[#6B6B6B]">
                {confirmedOrder.paymentMethod === "cod"
                  ? "Amount Payable on Delivery"
                  : "Total"}
              </span>
              <span className="text-base font-medium text-[#111111]">
                {formatPrice(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/bags"
              className="inline-block bg-[#111111] text-white micro-label px-10 py-4 hover:bg-[#9E121D] transition-colors"
            >
              Continue Exploring Millonlook
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* 2. Empty Bag Guard */
  if (cart.length === 0) {
    return (
      <div className="bg-white min-h-[70vh] flex flex-col items-center justify-center text-center px-6 py-24">
        <MillonlookLogo tone="dark" className="h-7 w-auto mb-6" />
        <h1 className="font-editorial text-4xl font-light text-[#111111] mb-3">
          Your Shopping Bag Is Empty
        </h1>
        <p className="text-xs text-[#6B6B6B] max-w-md leading-relaxed mb-8">
          Select a sculpted Millonlook handbag before proceeding to Cash on
          Delivery checkout.
        </p>
        <Link
          href="/bags"
          className="bg-[#111111] text-white micro-label px-9 py-4 hover:bg-[#9E121D] transition-colors"
        >
          Explore Handbags
        </Link>
      </div>
    );
  }

  /* 3. Bangladesh-Focused Cash On Delivery Checkout */
  return (
    <div className="bg-white border-b border-[#E7E3DD]">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Simple Name, Phone & Address Form */}
        <div className="lg:col-span-7 px-6 sm:px-10 lg:px-14 py-10 sm:py-14">
          <nav
            aria-label="Checkout steps"
            className="flex items-center gap-2 text-[10px] tracking-[0.12em] uppercase text-[#6B6B6B] mb-8"
          >
            <Link href="/bags" className="hover:text-[#111111]">
              Collection
            </Link>
            <span>/</span>
            <span className="text-[#111111] font-medium">
              Bangladesh Checkout
            </span>
            <span>/</span>
            <span className="text-[#9E121D]">Cash on Delivery</span>
          </nav>

          <div className="mb-8">
            <h1 className="font-editorial text-3xl sm:text-4xl font-light text-[#111111]">
              Delivery Details
            </h1>
            <p className="text-xs text-[#6B6B6B] mt-2">
              Fast nationwide delivery across Bangladesh — simply enter your
              name, mobile number, and full delivery address.
            </p>
          </div>

          <form onSubmit={handleSubmitOrder} className="space-y-9">
            {/* 1. Name, Phone & Address */}
            <section className="space-y-4">
              <h2 className="micro-label text-[#111111] pb-3 border-b border-[#E7E3DD]">
                1. Recipient Information
              </h2>

              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Nusrat Jahan"
                  className="w-full border border-[#E7E3DD] px-4 py-3.5 text-sm text-[#111111] placeholder:text-[#6B6B6B]/70 focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1.5">
                  Phone Number *
                </label>
                <div className="relative flex items-center">
                  <Phone
                    className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 pointer-events-none"
                    strokeWidth={1.4}
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XX-XXXXXX"
                    className="w-full border border-[#E7E3DD] pl-10 pr-4 py-3.5 text-sm text-[#111111] placeholder:text-[#6B6B6B]/70 focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <p className="text-[11px] text-[#6B6B6B] mt-1.5">
                  Our rider will call this number prior to doorstep delivery.
                </p>
              </div>

              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1.5">
                  Full Delivery Address *
                </label>
                <div className="relative">
                  <MapPin
                    className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-3.5 pointer-events-none"
                    strokeWidth={1.4}
                  />
                  <textarea
                    rows={3}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat, Road / Block, Area / Thana, District (e.g. House 14, Road 6, Banani, Dhaka)"
                    className="w-full border border-[#E7E3DD] pl-10 pr-4 py-3 text-sm text-[#111111] placeholder:text-[#6B6B6B]/70 focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>
            </section>

            {/* 2. Delivery Area (Inside Dhaka 60 ৳ / Sub Dhaka 70 ৳ / Outside Dhaka 120 ৳) */}
            <section>
              <h2 className="micro-label text-[#111111] pb-3 border-b border-[#E7E3DD] mb-4">
                2. Delivery Zone
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    liveZones.inside_dhaka,
                    liveZones.sub_dhaka,
                    liveZones.outside_dhaka,
                  ] as const
                ).map((item) => {
                  const active = zone === item.id;
                  return (
                    <label
                      key={item.id}
                      className={`flex items-start gap-2.5 border p-4 cursor-pointer transition-colors ${
                        active
                          ? "border-[#111111] bg-[#F7F5F2]/80"
                          : "border-[#E7E3DD] hover:border-[#111111]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="zone"
                        checked={active}
                        onChange={() => setZone(item.id)}
                        className="mt-0.5 accent-[#111111]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-[#111111]">
                            {item.label}
                          </span>
                          <span className="text-xs font-medium text-[#9E121D] shrink-0">
                            {formatPrice(item.fee)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6B6B6B] mt-1 leading-snug">
                          {item.eta}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* 3. Payment Method (Cash on Delivery First) */}
            <section>
              <h2 className="micro-label text-[#111111] pb-3 border-b border-[#E7E3DD] mb-4">
                3. Payment Method
              </h2>
              <div className="space-y-3">
                <label
                  className={`flex items-start gap-3.5 border p-4 sm:p-5 cursor-pointer transition-colors ${
                    paymentMethod === "cod"
                      ? "border-[#111111] bg-[#F7F5F2]/80"
                      : "border-[#E7E3DD]"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-1 accent-[#111111]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Banknote
                          className="w-4 h-4 text-[#111111]"
                          strokeWidth={1.5}
                        />
                        <span className="text-xs sm:text-sm font-medium text-[#111111]">
                          Cash on Delivery (COD)
                        </span>
                      </div>
                      <span className="text-[9px] tracking-[0.12em] uppercase bg-[#9E121D] text-white px-2 py-0.5">
                        Recommended
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6B6B] mt-1.5 leading-relaxed">
                      Pay in cash directly to the delivery courier when your
                      Millonlook box arrives. No advance card required.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3.5 border p-4 sm:p-5 cursor-pointer transition-colors ${
                    paymentMethod === "bkash"
                      ? "border-[#111111] bg-[#F7F5F2]/80"
                      : "border-[#E7E3DD]"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "bkash"}
                    onChange={() => setPaymentMethod("bkash")}
                    className="mt-1 accent-[#111111]"
                  />
                  <div className="flex-1">
                    <span className="text-xs sm:text-sm font-medium text-[#111111]">
                      bKash / Nagad (Optional Mobile Payment)
                    </span>
                    <p className="text-xs text-[#6B6B6B] mt-1">
                      Prefer digital payment? Select to pay via bKash/Nagad on
                      confirmation call or enter Transaction ID below.
                    </p>
                    {paymentMethod === "bkash" && (
                      <input
                        type="text"
                        value={bkashTrx}
                        onChange={(e) => setBkashTrx(e.target.value)}
                        placeholder="bKash / Nagad Transaction ID (optional)"
                        className="mt-3 w-full border border-[#E7E3DD] bg-white px-3.5 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                      />
                    )}
                  </div>
                </label>
              </div>
            </section>

            {/* 4. Optional Gift / Delivery Note */}
            <section>
              <label className="flex items-center gap-2 micro-label text-[#6B6B6B] mb-2">
                <Sparkles
                  className="w-3.5 h-3.5 text-[#9E121D]"
                  strokeWidth={1.5}
                />
                <span>Gift or Courier Note (Optional)</span>
              </label>
              <input
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="e.g. Call before arriving / Include birthday note..."
                className="w-full border border-[#E7E3DD] px-4 py-3 text-xs text-[#111111] placeholder:text-[#6B6B6B]/70 focus:outline-none focus:border-[#111111]"
              />
            </section>

            {formError && (
              <p className="text-xs text-[#9E121D] border border-[#9E121D]/30 bg-[#9E121D]/5 px-4 py-3">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#111111] text-white micro-label py-4 hover:bg-[#9E121D] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Truck className="w-4 h-4" strokeWidth={1.4} />
              <span>
                {submitting
                  ? "Submitting Order..."
                  : paymentMethod === "cod"
                    ? `Confirm Cash on Delivery Order — ${formatPrice(finalTotal)}`
                    : `Confirm Order — ${formatPrice(finalTotal)}`}
              </span>
            </button>

            <p className="flex items-center justify-center gap-2 text-[11px] text-[#6B6B6B]">
              <ShieldCheck
                className="w-4 h-4 text-[#111111]"
                strokeWidth={1.4}
              />
              <span>
                Signature Millonlook dust bag &amp; gift box included with every
                order
              </span>
            </p>
          </form>
        </div>

        {/* Right Column: Alabaster Order Summary */}
        <aside className="lg:col-span-5 bg-[#F7F5F2] border-t lg:border-t-0 lg:border-l border-[#E7E3DD] px-6 sm:px-10 py-10 sm:py-14">
          <div className="lg:sticky lg:top-[110px]">
            <h2 className="micro-label text-[#111111] pb-4 border-b border-[#E7E3DD]">
              Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>

            <ul className="divide-y divide-[#E7E3DD] py-4">
              {cart.map((item) => (
                <li
                  key={item.variantId}
                  className="py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="relative w-16 h-20 bg-white border border-[#E7E3DD] shrink-0 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-0 right-0 bg-[#111111] text-white text-[9px] w-5 h-5 flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs tracking-[0.12em] uppercase text-[#111111] font-medium truncate">
                        {item.name}
                      </p>
                      <p className="text-[10px] tracking-[0.08em] uppercase text-[#6B6B6B] truncate mt-0.5">
                        {item.editionLabel}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#111111] shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Privilege Code */}
            <form
              onSubmit={handleApplyPromo}
              className="py-5 border-t border-[#E7E3DD]"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Privilege code (try MILLON10)"
                  className="flex-1 bg-white border border-[#E7E3DD] px-3.5 py-2.5 text-xs text-[#111111] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#111111]"
                />
                <button
                  type="submit"
                  className="border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white micro-label px-5 transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoFeedback && (
                <p className="text-[11px] text-[#9E121D] mt-2">
                  {promoFeedback}
                </p>
              )}
            </form>

            {/* Totals Breakdown */}
            <div className="pt-5 border-t border-[#E7E3DD] space-y-2.5 text-xs">
              <div className="flex justify-between text-[#6B6B6B]">
                <span>Subtotal</span>
                <span className="text-[#111111]">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#9E121D]">
                  <span>Promo ({appliedPromo})</span>
                  <span>−{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6B6B6B]">
                <span>Delivery ({selectedZone.label})</span>
                <span className="text-[#111111]">
                  {formatPrice(selectedZone.fee)}
                </span>
              </div>
              <div className="flex justify-between text-[#6B6B6B]">
                <span>Payment</span>
                <span className="text-[#111111]">
                  {paymentMethod === "cod" ? "Cash on Delivery" : "bKash / Nagad"}
                </span>
              </div>
              <div className="pt-4 border-t border-[#E7E3DD] flex justify-between items-baseline">
                <span className="micro-label text-[#111111]">
                  {paymentMethod === "cod" ? "Payable on Delivery" : "Total"}
                </span>
                <span className="text-lg font-medium text-[#111111]">
                  {formatPrice(finalTotal)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
