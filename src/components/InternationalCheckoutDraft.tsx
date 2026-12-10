"use client";

/**
 * DRAFT: International Multi-Country & Card Checkout
 * Preserved for future international expansion.
 * To activate later, import and render this component from CheckoutClient.tsx.
 */

import React, { useState } from "react";
import Link from "next/link";
import { Check, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { MillonlookLogo } from "@/components/MillonlookLogo";

interface ConfirmedOrder {
  orderNumber: string;
  email: string;
  fullName: string;
  addressSummary: string;
  deliveryMethod: string;
  giftNote: string;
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

export function InternationalCheckoutDraft() {
  const { cart, cartSubtotal, clearCart } = useStore();

  const [email, setEmail] = useState("");
  const [newsletterOptIn, setNewsletterOptIn] = useState(true);
  const [country, setCountry] = useState("United States");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [phone, setPhone] = useState("");

  const [deliveryMethod, setDeliveryMethod] = useState<
    "express" | "boutique"
  >("express");
  const [includeGiftBox, setIncludeGiftBox] = useState(true);
  const [giftNote, setGiftNote] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"card" | "express">(
    "card"
  );
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardName, setCardName] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null
  );

  const discountAmount =
    appliedPromo === "MILLON10" ? Math.round(cartSubtotal * 0.1) : 0;
  const finalTotal = Math.max(0, cartSubtotal - discountAmount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === "MILLON10") {
      setAppliedPromo("MILLON10");
      setPromoFeedback("Atelier privilege applied: 10% courtesy reduction.");
    } else {
      setAppliedPromo(null);
      setPromoFeedback("Code not recognized. Try MILLON10 for 10% off.");
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !email.trim() ||
      !firstName.trim() ||
      !lastName.trim() ||
      !address.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      setFormError("Please complete all required contact and shipping fields.");
      return;
    }

    if (
      paymentMethod === "card" &&
      (cardNumber.replace(/\s+/g, "").length < 12 ||
        !expiry.trim() ||
        cvc.trim().length < 3)
    ) {
      setFormError("Please enter valid card details or select Express Pay.");
      return;
    }

    const orderNumber = `ML-${Math.floor(100000 + Math.random() * 900000)}`;
    const snapshot: ConfirmedOrder = {
      orderNumber,
      email: email.trim(),
      fullName: `${firstName.trim()} ${lastName.trim()}`,
      addressSummary: `${address.trim()}${
        apartment.trim() ? `, ${apartment.trim()}` : ""
      }, ${city.trim()} ${postalCode.trim()}, ${country}`,
      deliveryMethod:
        deliveryMethod === "express"
          ? "Complimentary Express Courier (1–2 Business Days)"
          : "Boutique Private Collection (Ready in 4 Hours)",
      giftNote: includeGiftBox ? giftNote.trim() : "",
      total: finalTotal,
      items: cart.map((item) => ({
        variantId: item.variantId,
        name: item.name,
        editionLabel: item.editionLabel,
        quantity: item.quantity,
        price: item.price,
        image: item.image,
      })),
    };

    setConfirmedOrder(snapshot);
    clearCart();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (confirmedOrder) {
    return (
      <div className="bg-white min-h-[75vh] py-16 sm:py-24 px-6">
        <div className="max-w-2xl mx-auto border border-[#E7E3DD] p-8 sm:p-14 bg-[#F7F5F2]/50">
          <div className="flex flex-col items-center text-center pb-8 border-b border-[#E7E3DD]">
            <div className="w-12 h-12 rounded-full bg-[#111111] text-white flex items-center justify-center mb-5">
              <Check className="w-5 h-5" strokeWidth={1.6} />
            </div>
            <p className="micro-label text-[#9E121D] mb-2">Order Confirmed</p>
            <h1 className="font-editorial text-4xl font-light text-[#111111]">
              Thank you, {confirmedOrder.fullName}
            </h1>
            <p className="text-xs text-[#6B6B6B] mt-3 leading-relaxed max-w-md">
              Confirmation reference{" "}
              <span className="text-[#111111] font-medium">
                {confirmedOrder.orderNumber}
              </span>{" "}
              has been sent to{" "}
              <span className="text-[#111111]">{confirmedOrder.email}</span>.
            </p>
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

  if (cart.length === 0) {
    return (
      <div className="bg-white min-h-[70vh] flex flex-col items-center justify-center text-center px-6 py-24">
        <MillonlookLogo tone="dark" className="h-7 w-auto mb-6" />
        <h1 className="font-editorial text-4xl font-light text-[#111111] mb-3">
          Your Shopping Bag Is Empty
        </h1>
        <Link
          href="/bags"
          className="bg-[#111111] text-white micro-label px-9 py-4 hover:bg-[#9E121D] transition-colors"
        >
          Explore Handbags
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white border-b border-[#E7E3DD]">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 px-6 sm:px-10 lg:px-14 py-10 sm:py-14">
          <h1 className="font-editorial text-3xl sm:text-4xl font-light text-[#111111] mb-8">
            International Checkout (Draft)
          </h1>
          <form onSubmit={handleSubmitOrder} className="space-y-10">
            <section>
              <h2 className="micro-label text-[#111111] pb-3 border-b border-[#E7E3DD] mb-5">
                1. Contact Information
              </h2>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address *"
                className="w-full border border-[#E7E3DD] px-4 py-3 text-xs text-[#111111]"
              />
              <label className="flex items-center gap-2.5 text-xs text-[#6B6B6B] mt-3">
                <input
                  type="checkbox"
                  checked={newsletterOptIn}
                  onChange={(e) => setNewsletterOptIn(e.target.checked)}
                />
                <span>Receive Millonlook international updates</span>
              </label>
            </section>

            <section>
              <h2 className="micro-label text-[#111111] pb-3 border-b border-[#E7E3DD] mb-5">
                2. Shipping Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="sm:col-span-2 border border-[#E7E3DD] px-4 py-3 text-xs bg-white"
                >
                  <option value="United States">United States</option>
                  <option value="France">France</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Italy">Italy</option>
                </select>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name *"
                  className="border border-[#E7E3DD] px-4 py-3 text-xs"
                />
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name *"
                  className="border border-[#E7E3DD] px-4 py-3 text-xs"
                />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address *"
                  className="sm:col-span-2 border border-[#E7E3DD] px-4 py-3 text-xs"
                />
                <input
                  type="text"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                  placeholder="Apartment (optional)"
                  className="sm:col-span-2 border border-[#E7E3DD] px-4 py-3 text-xs"
                />
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City *"
                  className="border border-[#E7E3DD] px-4 py-3 text-xs"
                />
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Postal code *"
                  className="border border-[#E7E3DD] px-4 py-3 text-xs"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone"
                  className="sm:col-span-2 border border-[#E7E3DD] px-4 py-3 text-xs"
                />
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-[#9E121D]" />
                <span className="micro-label">Delivery &amp; Payment</span>
              </div>
              <div className="flex gap-3 mb-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("express")}
                  className="border px-4 py-2 text-xs"
                >
                  Express
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("boutique")}
                  className="border px-4 py-2 text-xs"
                >
                  Boutique
                </button>
                <button
                  type="button"
                  onClick={() => setIncludeGiftBox(!includeGiftBox)}
                  className="border px-4 py-2 text-xs"
                >
                  Gift Box
                </button>
              </div>
              <input
                type="text"
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="Gift note"
                className="w-full border border-[#E7E3DD] px-4 py-2 text-xs mb-3"
              />
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className="border py-2 text-xs"
                >
                  Card
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("express")}
                  className="border py-2 text-xs"
                >
                  Express
                </button>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="Card number"
                  className="col-span-2 border px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  placeholder="MM/YY"
                  className="border px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                  placeholder="CVC"
                  className="border px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Name on card"
                  className="col-span-2 border px-3 py-2 text-xs"
                />
              </div>
            </section>

            {formError && <p className="text-xs text-[#9E121D]">{formError}</p>}

            <button
              type="submit"
              className="w-full bg-[#111111] text-white micro-label py-4 flex items-center justify-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Complete Order — ${finalTotal}</span>
            </button>
            <p className="flex items-center justify-center gap-2 text-[11px] text-[#6B6B6B]">
              <ShieldCheck className="w-4 h-4" />
              <span>Encrypted International Draft</span>
            </p>
          </form>
        </div>

        <aside className="lg:col-span-5 bg-[#F7F5F2] px-6 sm:px-10 py-10">
          <form onSubmit={handleApplyPromo} className="flex gap-2 mb-4">
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="MILLON10"
              className="flex-1 border bg-white px-3 py-2 text-xs"
            />
            <button type="submit" className="border px-4 text-xs">
              Apply
            </button>
          </form>
          {promoFeedback && (
            <p className="text-xs text-[#9E121D] mb-4">{promoFeedback}</p>
          )}
          <p className="text-sm font-medium">Total: ${finalTotal}</p>
        </aside>
      </div>
    </div>
  );
}
