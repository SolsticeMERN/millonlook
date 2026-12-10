"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { WishlistDrawer } from "@/components/WishlistDrawer";
import { TrackingPixels } from "@/components/TrackingPixels";
import { WhatsAppConcierge } from "@/components/WhatsAppConcierge";

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <div className="min-h-screen bg-[#F7F5F2]">{children}</div>;
  }

  return (
    <>
      <TrackingPixels />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <SearchOverlay />
      <WhatsAppConcierge />
    </>
  );
}
