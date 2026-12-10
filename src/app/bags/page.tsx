import type { Metadata } from "next";
import React, { Suspense } from "react";
import { CollectionClient } from "@/components/CollectionClient";
import { PRODUCTS } from "@/data/catalog";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://millonlook.com";

export const metadata: Metadata = {
  title: "Handbags Collection — Totes, Crossbody & Master Copy",
  description:
    "Browse all Millonlook handbags in Bangladesh: LV, Dior, Prada & Vogue 1:1 first master copies alongside original China-imported Chrisbella, Sufei, and Classic bags. Cash on Delivery nationwide.",
  alternates: {
    canonical: "/bags",
  },
  openGraph: {
    title: "Handbags Collection — MILLONLOOK",
    description:
      "Explore totes, crossbodies, shoulder bags, and evening domes available with Cash on Delivery across Bangladesh.",
    url: `${SITE_URL}/bags`,
    images: [
      {
        url: "/images/bento-feature.jpg",
        width: 1024,
        height: 1024,
        alt: "MILLONLOOK Handbags Collection",
      },
    ],
  },
};

export default function BagsPage() {
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "MILLONLOOK Handbags Collection",
    url: `${SITE_URL}/bags`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: PRODUCTS.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}/bags/${product.slug}`,
        name: product.name,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <Suspense
        fallback={
          <div className="min-h-screen bg-white px-8 py-16 text-center micro-label text-[#6B6B6B]">
            Loading Millonlook Collection...
          </div>
        }
      >
        <CollectionClient />
      </Suspense>
    </>
  );
}
