"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { MillonlookLogo } from "@/components/MillonlookLogo";
import { useIsMounted, useStore } from "@/context/StoreContext";

export function Header() {
  const { cartCount, wishlist, openCart, openWishlist, openSearch, siteSettings } =
    useStore();
  const mounted = useIsMounted();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [trackOrderNo, setTrackOrderNo] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [trackResult, setTrackResult] = useState<{
    orderNumber: string;
    orderStatus: string;
    courierProvider?: string;
    courierTrackingCode?: string;
    courierStatus?: string;
    totalAmount: number;
  } | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackResult(null);
    setTrackingLoading(true);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(trackOrderNo)}&phone=${encodeURIComponent(trackPhone)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setTrackError(data.error || "Order not found.");
      } else {
        setTrackResult(data.order);
      }
    } catch {
      setTrackError("Unable to check tracking right now.");
    } finally {
      setTrackingLoading(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E7E3DD]">
        {/* Slim Millonlook Crimson Announcement Bar */}
        {showAnnouncement && (
          <div className="relative bg-[#9E121D] text-white h-[30px] px-8 flex items-center justify-center">
            <p className="text-[10px] tracking-[0.14em] uppercase text-center truncate font-normal">
              {siteSettings.announcement_text}
            </p>
            <button
              type="button"
              onClick={() => setShowAnnouncement(false)}
              aria-label="Dismiss announcement"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition-colors p-1"
            >
              <X className="w-3 h-3" strokeWidth={1.5} />
            </button>
          </div>
        )}

        {/* 3-Zone Editorial Navigation */}
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 h-[64px] flex items-center justify-between gap-4">
          {/* Left Navigation (Desktop) */}
          <nav
            aria-label="Primary categories"
            className="hidden lg:flex items-center gap-6 flex-1"
          >
            <Link
              href="/bags?filter=new"
              className="micro-label text-[#111111] hover:text-[#9E121D] transition-colors whitespace-nowrap"
            >
              New In
            </Link>
            <Link
              href="/bags?filter=bestseller"
              className="micro-label text-[#111111] hover:text-[#9E121D] transition-colors whitespace-nowrap"
            >
              Bestsellers
            </Link>
            <Link
              href="/bags"
              className="micro-label text-[#111111] hover:text-[#9E121D] transition-colors whitespace-nowrap"
            >
              Bags
            </Link>
            <Link
              href="/bags?category=small-leather"
              className="micro-label text-[#111111] hover:text-[#9E121D] transition-colors whitespace-nowrap"
            >
              Small Leather
            </Link>
            <Link
              href="/bags?category=accessories"
              className="micro-label text-[#111111] hover:text-[#9E121D] transition-colors whitespace-nowrap"
            >
              Accessories
            </Link>
          </nav>

          {/* Left Mobile Trigger */}
          <div className="flex lg:hidden items-center flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="p-1.5 -ml-1.5 text-[#111111]"
            >
              <Menu className="w-5 h-5" strokeWidth={1.4} />
            </button>
          </div>

          {/* Centered Millonlook Wordmark */}
          <Link
            href="/"
            aria-label="Millonlook Home"
            className="shrink-0 flex items-center justify-center py-1"
          >
            <MillonlookLogo tone="dark" className="h-7 sm:h-8 w-auto" />
          </Link>

          {/* Right Utilities */}
          <div className="flex items-center justify-end gap-4 sm:gap-6 flex-1">
            <Link
              href="/#boutiques"
              className="hidden lg:inline-block micro-label text-[#111111] hover:text-[#9E121D] transition-colors whitespace-nowrap"
            >
              Boutiques
            </Link>
            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="hidden lg:inline-block micro-label text-[#111111] hover:text-[#9E121D] transition-colors whitespace-nowrap cursor-pointer"
            >
              Account
            </button>
            <button
              type="button"
              onClick={openSearch}
              className="flex items-center gap-1.5 micro-label text-[#111111] hover:text-[#9E121D] transition-colors cursor-pointer"
              aria-label="Search Millonlook"
            >
              <span className="hidden md:inline">Search</span>
              <Search className="w-4 h-4" strokeWidth={1.4} />
            </button>
            <button
              type="button"
              onClick={openWishlist}
              aria-label="Open wishlist"
              className="relative flex items-center text-[#111111] hover:text-[#9E121D] transition-colors cursor-pointer"
            >
              <Heart className="w-4 h-4" strokeWidth={1.4} />
              {mounted && wishlist.length > 0 && (
                <span className="ml-1 text-[10px] tracking-wider">
                  ({wishlist.length})
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={openCart}
              aria-label="Open shopping bag"
              className="relative flex items-center gap-1 text-[#111111] hover:text-[#9E121D] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.4} />
              <span className="text-[11px] tracking-wider">
                ({mounted ? cartCount : 0})
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[84%] max-w-sm bg-white h-full flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#E7E3DD]">
                <MillonlookLogo tone="dark" className="h-6 w-auto" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1"
                >
                  <X className="w-5 h-5" strokeWidth={1.4} />
                </button>
              </div>
              <nav className="mt-8 flex flex-col gap-5">
                {[
                  { label: "New In", href: "/bags?filter=new" },
                  { label: "Bestsellers", href: "/bags?filter=bestseller" },
                  { label: "All Bags", href: "/bags" },
                  { label: "Totes", href: "/bags?category=totes" },
                  { label: "Crossbody", href: "/bags?category=crossbody" },
                  { label: "Shoulder Bags", href: "/bags?category=shoulder" },
                  {
                    label: "Small Leather Goods",
                    href: "/bags?category=small-leather",
                  },
                  { label: "Accessories", href: "/bags?category=accessories" },
                ].map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-editorial text-2xl text-[#111111] hover:text-[#9E121D] transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="pt-8 border-t border-[#E7E3DD] space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAccountModalOpen(true);
                }}
                className="block micro-label text-[#111111]"
              >
                Client Account
              </button>
              <Link
                href="/#boutiques"
                onClick={() => setMobileMenuOpen(false)}
                className="block micro-label text-[#6B6B6B]"
              >
                Boutiques & Atelier
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Client Account / Atelier Concierge Modal */}
      {accountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setAccountModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-white border border-[#E7E3DD] p-8 sm:p-10 text-center">
            <button
              type="button"
              onClick={() => setAccountModalOpen(false)}
              aria-label="Close account modal"
              className="absolute right-4 top-4 p-1 text-[#6B6B6B] hover:text-[#111111]"
            >
              <X className="w-4 h-4" strokeWidth={1.4} />
            </button>
            <div className="flex justify-center mb-5">
              <MillonlookLogo tone="dark" showTagline className="h-10 w-auto" />
            </div>
            <h2 className="font-editorial text-2xl text-[#111111] mb-2">
              Order Tracking &amp; Concierge
            </h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed mb-6">
              Enter your Millonlook order reference and mobile number to check live parcel and Steadfast courier status.
            </p>
            <form onSubmit={handleTrackOrder} className="space-y-3 text-left">
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Order Number
                </label>
                <input
                  type="text"
                  required
                  value={trackOrderNo}
                  onChange={(e) => setTrackOrderNo(e.target.value)}
                  placeholder="e.g. ML-104821"
                  className="w-full border border-[#E7E3DD] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={trackPhone}
                  onChange={(e) => setTrackPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full border border-[#E7E3DD] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#111111]"
                />
              </div>
              {trackError && (
                <p className="text-xs text-[#9E121D]">{trackError}</p>
              )}
              {trackResult && (
                <div className="border border-[#E7E3DD] bg-[#F7F5F2] p-3.5 text-xs space-y-1">
                  <p className="font-medium text-[#111111]">
                    Order {trackResult.orderNumber} —{" "}
                    <span className="uppercase text-[#9E121D]">
                      {trackResult.orderStatus}
                    </span>
                  </p>
                  {trackResult.courierTrackingCode ? (
                    <p className="text-[#6B6B6B]">
                      Steadfast Tracking:{" "}
                      <span className="text-[#111111] font-medium">
                        {trackResult.courierTrackingCode}
                      </span>{" "}
                      ({trackResult.courierStatus || "in_review"})
                    </p>
                  ) : (
                    <p className="text-[#6B6B6B]">
                      Preparing for Steadfast courier dispatch.
                    </p>
                  )}
                </div>
              )}
              <button
                type="submit"
                disabled={trackingLoading}
                className="w-full bg-[#111111] text-white micro-label py-3.5 hover:bg-[#9E121D] transition-colors cursor-pointer disabled:opacity-60"
              >
                {trackingLoading ? "Checking Order..." : "Track Order Status"}
              </button>
            </form>
            <div className="mt-6 pt-5 border-t border-[#E7E3DD]">
              <Link
                href="/admin"
                onClick={() => setAccountModalOpen(false)}
                className="inline-block micro-label text-[#9E121D] hover:text-[#111111] transition-colors"
              >
                Staff &amp; Owner Admin Portal →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
