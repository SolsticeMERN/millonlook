"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";

export function HomeHero() {
  const { siteSettings } = useStore();

  return (
    <section className="relative w-full h-[76vh] min-h-[540px] max-h-[860px] overflow-hidden bg-[#1D1B1A]">
      <img
        src={siteSettings.hero_image || "/images/hero-editorial.jpg"}
        alt="Millonlook Atelier Handbag Collection"
        className="w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-14 pb-12 sm:pb-16">
        <p className="micro-label text-white/80 mb-3">
          {siteSettings.hero_eyebrow}
        </p>
        <h1 className="font-editorial text-4xl sm:text-6xl font-light text-white tracking-wide max-w-xl leading-[1.08]">
          {siteSettings.hero_title}
        </h1>
        <p className="text-xs sm:text-sm text-white/85 max-w-md mt-3 leading-relaxed">
          {siteSettings.hero_subtitle}
        </p>
        <div className="mt-6">
          <Link
            href="/bags"
            className="inline-block micro-label text-white border-b border-white pb-1 hover:text-white/80 hover:border-white/70 transition-colors"
          >
            Discover the Collection
          </Link>
        </div>
      </div>
    </section>
  );
}
