import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { SIGNATURE_SILHOUETTES } from "@/data/catalog";
import { HomeCarousel } from "@/components/HomeCarousel";
import { HomeHero } from "@/components/HomeHero";
import { MillonlookLogo } from "@/components/MillonlookLogo";
import { OrderTrackerBand } from "@/components/OrderTrackerBand";

export const metadata: Metadata = {
  title: "MILLONLOOK — Premium Handbags & Imported Bags in Bangladesh",
  description:
    "Discover curated totes, crossbody bags, shoulder bags, Chrisbella, Sufei, Classic originals, and 1:1 first master copy handbags with Cash on Delivery across Bangladesh.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="w-full bg-white">
      {/* 1. Full-Bleed Editorial Hero Banner */}
      <HomeHero />

      {/* 2. Stacked Editorial Category Typography */}
      <section className="py-20 sm:py-28 px-6 bg-white text-center">
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-3 sm:gap-4">
          {[
            { label: "TOTES", href: "/bags?category=totes" },
            { label: "CROSSBODY", href: "/bags?category=crossbody" },
            { label: "SHOULDER BAGS", href: "/bags?category=shoulder" },
            {
              label: "SMALL LEATHER GOODS",
              href: "/bags?category=small-leather",
            },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="font-editorial text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-[0.06em] text-[#8E1B26] hover:text-[#111111] transition-colors leading-[1.12]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Horizontal Silhouette Strip */}
      <section className="pb-16 px-4 sm:px-10 max-w-[1600px] mx-auto">
        <div className="flex items-center justify-start lg:justify-center gap-6 sm:gap-10 overflow-x-auto no-scrollbar py-4">
          {SIGNATURE_SILHOUETTES.map((item) => (
            <Link
              key={item.name}
              href={`/bags/${item.slug}`}
              className="group flex flex-col items-center shrink-0 w-24 sm:w-28"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#F7F5F2] overflow-hidden flex items-center justify-center transition-transform duration-500 group-hover:-translate-y-1">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-editorial italic text-sm text-[#111111] mt-2 group-hover:text-[#9E121D] transition-colors">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Shop by Brand & Quality Grade Showcase */}
      <section className="py-12 sm:py-16 px-6 sm:px-10 max-w-[1440px] mx-auto border-t border-[#E7E3DD]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="micro-label text-[#9E121D] mb-1.5">
              Verified Provenance
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-light text-[#111111]">
              Browse by House Line &amp; Grade
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              "Chrisbella",
              "Sufei",
              "Classic",
              "LV Inspired / Atelier",
              "Dior Inspired",
              "Prada Inspired",
              "Vogue",
            ].map((brand) => (
              <Link
                key={brand}
                href={`/bags?brand=${encodeURIComponent(brand)}`}
                className="text-[10px] tracking-[0.12em] uppercase px-3 py-1.5 border border-[#E7E3DD] text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
              >
                {brand.replace(" Inspired / Atelier", "").replace(" Inspired", "")}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/bags?grade=China%20Imported"
            className="group border border-[#E7E3DD] bg-[#FAF9F7] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 hover:border-[#111111] transition-colors"
          >
            <div className="w-28 h-28 sm:w-32 sm:h-32 bg-white overflow-hidden shrink-0">
              <img
                src="/images/bag-solis-taupe.jpg"
                alt="Original China Imported Handbags — Chrisbella, Sufei & Classic"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div>
              <p className="micro-label text-[#9E121D] mb-1">
                China Imported Originals
              </p>
              <h3 className="font-editorial text-2xl sm:text-3xl font-light text-[#111111]">
                Chrisbella, Sufei &amp; Classic
              </h3>
              <p className="text-xs text-[#6B6B6B] mt-2 leading-relaxed">
                Factory-sealed genuine brand labels with structured lining, polished hardware, and matching dustbags.
              </p>
              <span className="inline-block micro-label text-[#111111] border-b border-[#111111] pb-0.5 mt-4 group-hover:text-[#9E121D] group-hover:border-[#9E121D]">
                Explore China Imported
              </span>
            </div>
          </Link>

          <Link
            href="/bags?grade=First%20Master%20Copy"
            className="group border border-[#E7E3DD] bg-[#FAF9F7] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 hover:border-[#111111] transition-colors"
          >
            <div className="w-28 h-28 sm:w-32 sm:h-32 bg-white overflow-hidden shrink-0">
              <img
                src="/images/bag-luna-camel.jpg"
                alt="1:1 First Master Copy Boutique Editions"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div>
              <p className="micro-label text-[#9E121D] mb-1">
                Boutique-Grade Craft
              </p>
              <h3 className="font-editorial text-2xl sm:text-3xl font-light text-[#111111]">
                1:1 First Master Copy Editions
              </h3>
              <p className="text-xs text-[#6B6B6B] mt-2 leading-relaxed">
                Exact proportion stitching, weighty brushed alloy clasps, and grained calfskin texture inspected piece by piece.
              </p>
              <span className="inline-block micro-label text-[#111111] border-b border-[#111111] pb-0.5 mt-4 group-hover:text-[#9E121D] group-hover:border-[#9E121D]">
                Explore Master Copy
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 5. 4-Column Lookbook Mosaic Grid */}
      <section className="w-full grid grid-cols-2 lg:grid-cols-4 gap-0">
        <Link
          href="/bags/aurelia-atelier"
          className="group relative aspect-square overflow-hidden bg-[#ECE9E4]"
        >
          <img
            src="/images/bento-feature.jpg"
            alt="Aurelia Atelier Carryall"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end p-5">
            <span className="micro-label text-white opacity-0 group-hover:opacity-100 transition-opacity">
              Aurelia — Atelier Carryall
            </span>
          </div>
        </Link>

        <Link
          href="/bags/solis-dome"
          className="group relative aspect-square overflow-hidden bg-[#A9BFBC]"
        >
          <img
            src="/images/editorial-sage-still.jpg"
            alt="Solis Stone Taupe Dome"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end p-5">
            <span className="micro-label text-white opacity-0 group-hover:opacity-100 transition-opacity">
              Solis — Stone Taupe
            </span>
          </div>
        </Link>

        <Link
          href="/bags/vela-crossbody"
          className="group relative aspect-square overflow-hidden bg-[#ECE7E0]"
        >
          <img
            src="/images/editorial-stone-still.jpg"
            alt="Vela Architectural Crossbody"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end p-5">
            <span className="micro-label text-[#111111] opacity-0 group-hover:opacity-100 transition-opacity">
              Vela — Black Cherry
            </span>
          </div>
        </Link>

        <Link
          href="/bags/luna-tote"
          className="group relative aspect-square overflow-hidden bg-[#9E121D]"
        >
          <img
            src="/images/editorial-crimson-still.jpg"
            alt="Luna Textured Camel on Crimson"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end p-5">
            <span className="micro-label text-white opacity-0 group-hover:opacity-100 transition-opacity">
              Luna — Textured Camel
            </span>
          </div>
        </Link>
      </section>

      {/* 5. 50/50 Asymmetric Split Showcase */}
      <section className="w-full grid grid-cols-1 md:grid-cols-2">
        <Link
          href="/bags/noor-mini-tote"
          className="group relative aspect-[4/4.3] overflow-hidden bg-[#262322]"
        >
          <img
            src="/images/editorial-obsidian-still.jpg"
            alt="Obsidian Grained Calfskin Silhouette"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute bottom-8 left-8 text-white">
            <p className="micro-label text-white/75">Monochrome Study</p>
            <p className="font-editorial text-2xl sm:text-3xl font-light mt-1">
              Grained Obsidian Craft
            </p>
          </div>
        </Link>

        <Link
          href="/bags/kora-crimson"
          className="group relative aspect-[4/4.3] overflow-hidden bg-[#9E121D]"
        >
          <img
            src="/images/editorial-crimson-silk.jpg"
            alt="Crimson Mulberry Silk and Pebbled Calfskin Detail"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute bottom-8 left-8 text-white">
            <p className="micro-label text-white/85">House Signature</p>
            <p className="font-editorial text-2xl sm:text-3xl font-light mt-1">
              The Crimson Accent
            </p>
          </div>
        </Link>
      </section>

      {/* 6. Deep Burgundy Featured Collection Band (6-Card Carousel) */}
      <HomeCarousel />

      {/* 7. Shop by Occasion & Capacity ("What Fits Inside") */}
      <section className="py-16 sm:py-24 px-6 sm:px-10 max-w-[1440px] mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="micro-label text-[#9E121D] mb-2">
            Designed Around Your Day
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-light text-[#111111]">
            Shop by Occasion &amp; What Fits Inside
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Work, University & Carryall",
              capacity: 'Fits 14" Laptop, Notebook, Cosmetics Pouch & Bottle',
              href: "/bags?category=totes",
              image: "/images/bag-luna-obsidian.jpg",
              cta: "Shop Totes",
            },
            {
              title: "Daily Hands-Free Errands",
              capacity: "Fits Pro Max Phone, Long Wallet, Keys & Sunglasses",
              href: "/bags?category=crossbody",
              image: "/images/bag-vela-cherry.jpg",
              cta: "Shop Crossbody",
            },
            {
              title: "Wedding, Dawat & Evening",
              capacity: "Fits Phone, Compact Powder, Lipstick & Cardholder",
              href: "/bags?category=small-leather",
              image: "/images/bag-solis-crimson.jpg",
              cta: "Shop Evening Domes",
            },
          ].map((occasion) => (
            <Link
              key={occasion.title}
              href={occasion.href}
              className="group border border-[#E7E3DD] bg-white overflow-hidden flex flex-col hover:border-[#111111] transition-colors"
            >
              <div className="aspect-[4/3] bg-[#F7F5F2] overflow-hidden">
                <img
                  src={occasion.image}
                  alt={occasion.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-editorial text-2xl font-light text-[#111111]">
                    {occasion.title}
                  </h3>
                  <p className="text-xs text-[#6B6B6B] mt-2 leading-relaxed">
                    {occasion.capacity}
                  </p>
                </div>
                <span className="inline-block self-start micro-label text-[#111111] border-b border-[#111111] pb-0.5 mt-5 group-hover:text-[#9E121D] group-hover:border-[#9E121D]">
                  {occasion.cta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Craftsmanship & Boutique 50/50 Split */}
      <section
        id="craftsmanship"
        className="w-full grid grid-cols-1 md:grid-cols-2 border-b border-[#E7E3DD]"
      >
        <div
          id="boutiques"
          className="bg-[#F4F2EF] flex flex-col items-center justify-center text-center px-8 sm:px-16 py-20 sm:py-28"
        >
          <MillonlookLogo tone="dark" showTagline className="h-12 w-auto mb-8" />
          <h2 className="font-editorial text-3xl sm:text-4xl font-light text-[#111111] max-w-md leading-snug">
            Sculpted leatherwork shaped by restraint, proportion, and tactile permanence.
          </h2>
          <p className="text-xs text-[#6B6B6B] max-w-md mt-5 leading-relaxed">
            Every Millonlook handbag begins as a single architectural fold—cut
            from certified full-grain hides, edge-glazed by hand, and finished
            in numbered atelier batches.
          </p>
          <Link
            href="/bags"
            className="mt-8 micro-label text-[#111111] border-b border-[#111111] pb-1 hover:text-[#9E121D] hover:border-[#9E121D] transition-colors"
          >
            Explore Flagship Silhouettes
          </Link>
        </div>

        <div className="relative min-h-[420px] sm:min-h-[540px] bg-[#161515] overflow-hidden">
          <img
            src="/images/editorial-crimson-still.jpg"
            alt="Millonlook Flagship Gallery Presentation"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent flex items-end p-8 sm:p-12">
            <div className="text-white">
              <p className="micro-label text-white/80">Flagship Salon</p>
              <p className="font-editorial text-2xl sm:text-3xl font-light mt-1">
                Private Appointments & Bespoke Leather Care
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Asymmetric Editorial Gallery Collage */}
      <section
        id="philosophy"
        className="py-24 sm:py-32 px-6 sm:px-12 max-w-[1440px] mx-auto"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-3 flex flex-col gap-8">
            <Link href="/bags/luna-tote" className="block bg-[#F7F5F2] overflow-hidden">
              <img
                src="/images/bag-luna-camel.jpg"
                alt="Luna Camel"
                className="w-full aspect-square object-cover hover:scale-105 transition-transform duration-500"
              />
            </Link>
            <div className="w-3/4 self-end bg-[#F7F5F2] overflow-hidden">
              <img
                src="/images/bag-vela-cherry.jpg"
                alt="Vela Black Cherry"
                className="w-full aspect-square object-cover"
              />
            </div>
          </div>

          <div className="md:col-span-6 text-center px-4 py-8">
            <p className="micro-label text-[#9E121D] mb-4">House Manifesto</p>
            <blockquote className="font-editorial italic text-3xl sm:text-5xl font-light text-[#111111] leading-tight">
              &ldquo;Fashion • Style • You — Sculpted for everyday elegance.&rdquo;
            </blockquote>
            <p className="text-xs text-[#6B6B6B] max-w-md mx-auto mt-6 leading-relaxed">
              Designed to move effortlessly between quiet mornings and evening
              architecture, each Millonlook piece pairs minimal form with bold
              personal confidence.
            </p>
          </div>

          <div className="md:col-span-3 flex flex-col gap-8">
            <div className="w-3/4 bg-[#9E121D] p-3">
              <img
                src="/images/millonlook-brand-logo.jpg"
                alt="Millonlook Signature Emblem"
                className="w-full h-auto object-contain"
              />
            </div>
            <Link href="/bags/solis-dome" className="block bg-[#F7F5F2] overflow-hidden">
              <img
                src="/images/bag-solis-taupe.jpg"
                alt="Solis Dome Taupe"
                className="w-full aspect-square object-cover hover:scale-105 transition-transform duration-500"
              />
            </Link>
          </div>
        </div>
      </section>
      {/* Verified Client Notes */}
      <section className="py-16 px-6 sm:px-10 max-w-[1440px] mx-auto border-t border-[#E7E3DD]">
        <div className="text-center mb-10">
          <p className="micro-label text-[#9E121D] mb-2">
            Clientele Testimonials
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-light text-[#111111]">
            Worn Across Dhaka, Chattogram &amp; Sylhet
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              quote:
                '"Ordered the Luna Tote in Camel with COD to Banani. The pebble grain leather and gold clasp feel truly boutique-grade."',
              client: "Tasnim A.",
              location: "Banani, Dhaka • Verified COD Order",
            },
            {
              quote:
                '"Received my Chrisbella Solis Dome via Steadfast within 36 hours in Chattogram. Packed with dustbag and zero creases."',
              client: "Farhana R.",
              location: "Nasirabad, Chattogram • Verified Buyer",
            },
            {
              quote:
                '"The Vela Black Cherry crossbody holds my iPhone and wallet effortlessly. Checked everything before paying the rider."',
              client: "Nusrat J.",
              location: "Zindabazar, Sylhet • Repeat Client",
            },
          ].map((review) => (
            <div
              key={review.client}
              className="border border-[#E7E3DD] bg-[#FAF9F7] p-7 flex flex-col justify-between"
            >
              <p className="font-editorial italic text-xl text-[#111111] leading-relaxed">
                {review.quote}
              </p>
              <div className="mt-6 pt-4 border-t border-[#E7E3DD]">
                <p className="micro-label text-[#111111]">{review.client}</p>
                <p className="text-[11px] text-[#6B6B6B] mt-0.5">
                  {review.location}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bangladesh COD Assurance & Parcel Tracker */}
      <OrderTrackerBand />
    </div>
  );
}
