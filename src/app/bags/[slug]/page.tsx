import type { Metadata } from "next";
import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { formatPrice, PRODUCTS } from "@/data/catalog";
import { getProductBySlugFromDb } from "@/lib/db";
import { ProductDetailClient } from "@/components/ProductDetailClient";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://millonlook.com";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const product = getProductBySlugFromDb(slug);
  if (!product) {
    return {
      title: "Piece Not Found",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = `/bags/${product.slug}`;
  const primaryImage = product.variants[0]?.image || "/images/bento-feature.jpg";
  const seoTitle = `${product.name} (${formatPrice(product.price)}) — ${product.categoryLabel}`;
  const seoDescription = `${product.shortTagline}. Available in ${product.variants
    .map((v) => v.colorName)
    .join(", ")} with Cash on Delivery across Bangladesh.`;

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${seoTitle} | MILLONLOOK`,
      description: seoDescription,
      url: `${SITE_URL}${canonicalPath}`,
      type: "website",
      images: [
        {
          url: primaryImage,
          width: 1024,
          height: 1024,
          alt: `${product.name} — MILLONLOOK`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seoTitle} | MILLONLOOK`,
      description: seoDescription,
      images: [primaryImage],
    },
  };
}

async function ProductDetailsLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const product = getProductBySlugFromDb(slug);
  if (!product) {
    notFound();
  }

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.variants.map((v) => `${SITE_URL}${v.image}`),
    brand: {
      "@type": "Brand",
      name: "MILLONLOOK",
    },
    category: product.categoryLabel,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/bags/${product.slug}`,
      priceCurrency: "BDT",
      price: product.price,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Bags",
        item: `${SITE_URL}/bags`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${SITE_URL}/bags/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient product={product} />
    </>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white px-8 py-16 text-center micro-label text-[#6B6B6B]">
          Loading Silhouette...
        </div>
      }
    >
      <ProductDetailsLoader params={params} />
    </Suspense>
  );
}
