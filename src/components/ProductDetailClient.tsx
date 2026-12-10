"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
} from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { LiveCatalogProduct, useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";

type InfoTab = "DESCRIPTION" | "DETAILS" | "DELIVERY" | "RETURNS";

interface ProductDetailClientProps {
  product: LiveCatalogProduct;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialVariantId = searchParams.get("variant");
  const initialIndex = useMemo(() => {
    if (!initialVariantId) return 0;
    const found = product.variants.findIndex((v) => v.id === initialVariantId);
    return found >= 0 ? found : 0;
  }, [initialVariantId, product.variants]);

  const [variantIdx, setVariantIdx] = useState(initialIndex);
  const [activeTab, setActiveTab] = useState<InfoTab>("DESCRIPTION");
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  const swatchCarouselRef = useRef<HTMLDivElement>(null);
  const { addToCart, toggleWishlist, isWishlisted, catalogProducts } = useStore();

  useEffect(() => {
    try {
      const key = "millonlook_recently_viewed_v1";
      const raw = localStorage.getItem(key);
      const parsed: string[] = raw ? JSON.parse(raw) : [];
      const next = [
        product.slug,
        ...parsed.filter((s) => typeof s === "string" && s !== product.slug),
      ].slice(0, 6);
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, [product.slug]);

  const activeVariant = product.variants[variantIdx] ?? product.variants[0];
  const saved = isWishlisted(product.slug);

  const gallerySlides =
    activeVariant.galleryImages && activeVariant.galleryImages.length > 0
      ? activeVariant.galleryImages
      : [
          activeVariant.image,
          ...product.editorialImages.filter((img) => img !== activeVariant.image),
        ];

  const relatedProducts = catalogProducts.filter(
    (p) => p.slug !== product.slug
  ).slice(0, 4);

  const handleAddToCart = () => {
    addToCart({
      productSlug: product.slug,
      variantId: activeVariant.id,
      name: product.name,
      editionLabel: activeVariant.editionLabel,
      colorName: activeVariant.colorName,
      price: product.price,
      image: activeVariant.image,
    });
  };

  const handleBuyNow = () => {
    addToCart(
      {
        productSlug: product.slug,
        variantId: activeVariant.id,
        name: product.name,
        editionLabel: activeVariant.editionLabel,
        colorName: activeVariant.colorName,
        price: product.price,
        image: activeVariant.image,
      },
      1,
      false
    );
    router.push("/checkout");
  };

  const handleToggleWishlist = () => {
    toggleWishlist({
      productSlug: product.slug,
      variantId: activeVariant.id,
      name: product.name,
      editionLabel: activeVariant.editionLabel,
      price: product.price,
      image: activeVariant.image,
    });
  };

  const shiftVariant = (dir: -1 | 1) => {
    const next =
      (variantIdx + dir + product.variants.length) % product.variants.length;
    setVariantIdx(next);
  };

  return (
    <div className="bg-white">
      {/* 50/50 Split-Screen PDP */}
      <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-[#E7E3DD]">
        {/* Mobile Horizontal Swipeable Gallery */}
        <div className="lg:hidden flex overflow-x-auto snap-x snap-mandatory no-scrollbar bg-[#F7F5F2]">
          {gallerySlides.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="w-full shrink-0 snap-center aspect-[4/5]"
            >
              <img
                src={src}
                alt={`${product.name} view ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Desktop Left Column: Vertical Stack of Full-Bleed High-Res Shots */}
        <div className="hidden lg:flex flex-col bg-[#F7F5F2]">
          {gallerySlides.map((src, idx) => (
            <div key={`${src}-${idx}`} className="w-full aspect-[4/4.6] overflow-hidden">
              <img
                src={src}
                alt={`${product.name} — ${activeVariant.colorName} editorial ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Right Column: Sticky Purchase Panel */}
        <div className="relative bg-white">
          <div className="lg:sticky lg:top-[95px] lg:max-h-[calc(100vh-95px)] lg:overflow-y-auto no-scrollbar px-6 sm:px-12 lg:px-16 xl:px-24 py-10 lg:py-12 max-w-xl mx-auto">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center justify-center gap-2 text-[10px] tracking-[0.12em] uppercase text-[#6B6B6B] mb-6"
            >
              <Link href="/bags" className="hover:text-[#111111]">
                Bags
              </Link>
              <span>/</span>
              <Link
                href={`/bags?category=${product.category}`}
                className="hover:text-[#111111]"
              >
                {product.categoryLabel}
              </Link>
              <span>/</span>
              <span className="text-[#111111]">{product.silhouette}</span>
            </nav>

            {/* Centered Product Header */}
            <div className="text-center">
              <h1 className="font-editorial text-3xl sm:text-4xl font-light tracking-wide text-[#111111]">
                {product.name}
              </h1>
              <p className="micro-label text-[#6B6B6B] mt-1">
                {activeVariant.editionLabel}
              </p>
              <p className="text-sm text-[#111111] mt-2 font-normal">
                {formatPrice(product.price)}
              </p>
              <p className="inline-block text-[10px] tracking-[0.11em] uppercase text-[#9E121D] border border-[#9E121D]/25 bg-[#9E121D]/[0.04] px-3 py-1 mt-3">
                Cash on Delivery Across Bangladesh
              </p>
            </div>

            {/* Dynamic Studio Cutout Preview */}
            <div className="my-5 aspect-square max-h-[240px] mx-auto bg-[#F7F5F2] overflow-hidden">
              <img
                src={activeVariant.image}
                alt={`${product.name} in ${activeVariant.colorName}`}
                className="w-full h-full object-cover transition-opacity duration-300"
              />
            </div>

            {/* Thumbnail Swatch Carousel */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-[10px] tracking-[0.12em] uppercase text-[#6B6B6B] mb-2.5">
                <span>Color: {activeVariant.colorName}</span>
                <span>{activeVariant.leatherFinish}</span>
              </div>

              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => shiftVariant(-1)}
                  aria-label="Previous leather edition"
                  className="p-1.5 text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.4} />
                </button>

                <div
                  ref={swatchCarouselRef}
                  className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1"
                >
                  {product.variants.map((variant, idx) => (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      aria-label={`Select ${variant.colorName}`}
                      className={`w-14 h-16 bg-[#F7F5F2] overflow-hidden shrink-0 transition-all cursor-pointer ${
                        idx === variantIdx
                          ? "border border-[#111111]"
                          : "border border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={variant.image}
                        alt={variant.colorName}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => shiftVariant(1)}
                  aria-label="Next leather edition"
                  className="p-1.5 text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.4} />
                </button>
              </div>
            </div>

            {/* Stock Status + Add to Cart & Buy Now CTAs */}
            <div className="flex items-center justify-center gap-2 text-[11px] text-[#6B6B6B] mb-3 text-center">
              <span>
                {!activeVariant.inStock || (activeVariant.stockQty !== undefined && activeVariant.stockQty <= 0)
                  ? "Out of stock — check back soon"
                  : activeVariant.stockQty !== undefined && activeVariant.stockQty <= 4
                    ? `Low stock: Only ${activeVariant.stockQty} left — ships in 24h`
                    : activeVariant.shippingNote}
              </span>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-stretch gap-2.5">
                <button
                  type="button"
                  disabled={!activeVariant.inStock || (activeVariant.stockQty !== undefined && activeVariant.stockQty <= 0)}
                  onClick={handleAddToCart}
                  className="flex-1 border border-[#111111] bg-white text-[#111111] micro-label py-4 hover:bg-[#F7F5F2] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {!activeVariant.inStock || (activeVariant.stockQty !== undefined && activeVariant.stockQty <= 0)
                    ? "Out of Stock"
                    : "Add to Cart"}
                </button>
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                  className="w-12 border border-[#E7E3DD] hover:border-[#111111] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Heart
                    className="w-4 h-4"
                    strokeWidth={1.4}
                    color={saved ? "#9E121D" : "#111111"}
                    fill={saved ? "#9E121D" : "none"}
                  />
                </button>
              </div>
              <button
                type="button"
                disabled={!activeVariant.inStock || (activeVariant.stockQty !== undefined && activeVariant.stockQty <= 0)}
                onClick={handleBuyNow}
                className="w-full bg-[#111111] text-white micro-label py-4 hover:bg-[#9E121D] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Buy Now — Cash on Delivery
              </button>
            </div>

            {/* Underlined Horizontal Info Tabs */}
            <div className="mt-10 border-b border-[#E7E3DD] flex items-center justify-between gap-3">
              {(["DESCRIPTION", "DETAILS", "DELIVERY", "RETURNS"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`pb-2.5 text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                      activeTab === tab
                        ? "text-[#111111] border-b border-[#111111] -mb-[1px] font-medium"
                        : "text-[#6B6B6B] hover:text-[#111111]"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>

            <div className="py-5 text-xs text-[#6B6B6B] leading-relaxed min-h-[115px]">
              {activeTab === "DESCRIPTION" && <p>{product.description}</p>}
              {activeTab === "DETAILS" && (
                <ul className="space-y-1.5 list-disc list-inside">
                  {product.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}
              {activeTab === "DELIVERY" && (
                <p>
                  Fast nationwide delivery across Bangladesh: Inside Dhaka 60 ৳
                  (24–48h), Sub Dhaka 70 ৳ (24–48h), Outside Dhaka 120 ৳ (2–4
                  business days). Cash on Delivery (COD) available on all
                  orders, packed in a Millonlook organic cotton dust bag.
                </p>
              )}
              {activeTab === "RETURNS" && (
                <p>
                  Returns and complimentary exchanges are accepted within 15 days
                  of delivery provided the piece remains unworn with protective
                  seals and dust bag intact.
                </p>
              )}
            </div>

            {/* Expandable + Accordions */}
            <div className="mt-6 border-t border-[#E7E3DD]">
              {[
                {
                  id: "dimensions",
                  title: "Dimensions & weight",
                  content: `Dimensions: ${product.dimensions.size} • Weight: ${product.dimensions.weight} • Strap: ${product.dimensions.strapDrop} • Origin: ${product.dimensions.origin}`,
                },
                {
                  id: "care",
                  title: "Care & materials",
                  content: product.care,
                },
                {
                  id: "shipping",
                  title: "Shipping & returns",
                  content:
                    "Dispatched within 24 business hours via insured express courier. Prepaid return label provided upon concierge request.",
                },
              ].map((row) => {
                const isOpen = openAccordion === row.id;
                return (
                  <div key={row.id} className="border-b border-[#E7E3DD]">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAccordion(isOpen ? null : row.id)
                      }
                      className="w-full py-4 flex items-center justify-between text-left text-xs text-[#111111] hover:text-[#9E121D] transition-colors cursor-pointer"
                    >
                      <span>{row.title}</span>
                      {isOpen ? (
                        <Minus className="w-3.5 h-3.5" strokeWidth={1.4} />
                      ) : (
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.4} />
                      )}
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-xs text-[#6B6B6B] leading-relaxed">
                        {row.content}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            {/* Sticky Atelier Heritage Card (Always Visible While Scrolling Gallery) */}
            <div className="mt-7 bg-[#EFECE8] p-5 sm:p-6 border border-[#E7E3DD]">
              <p className="micro-label text-[#9E121D] mb-1.5">
                Atelier Heritage
              </p>
              <h3 className="font-editorial text-xl sm:text-2xl font-light text-[#111111] mb-2 leading-snug">
                Sculpted leatherwork, passed through artisan hands.
              </h3>
              <p className="text-xs text-[#6B6B6B] leading-relaxed">
                Our partner leather workshops combine architectural precision
                with generations of saddlery craft. Every fold, seam, and
                hand-painted edge on the {product.silhouette} is shaped to
                soften gracefully over years of daily wear.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Below-the-Fold Heritage Band (50/50 Stone Story + Craft Panel) */}
      <section className="grid grid-cols-1 md:grid-cols-2 border-b border-[#E7E3DD]">
        <div className="bg-[#EFECE8] px-8 sm:px-14 lg:px-20 py-16 sm:py-24 flex flex-col justify-center">
          <div className="md:sticky md:top-[120px]">
            <p className="micro-label text-[#9E121D] mb-3">
              Atelier Heritage
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-light text-[#111111] mb-4">
              Sculpted leatherwork, passed through artisan hands.
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6B6B] leading-relaxed max-w-md">
              Our partner leather workshops combine architectural precision with
              generations of saddlery craft. Every fold, seam, and hand-painted
              edge on the {product.silhouette} is shaped to soften gracefully
              over years of daily wear.
            </p>
          </div>
        </div>

        <div className="aspect-[4/3] md:aspect-auto md:min-h-[420px] bg-[#262322] overflow-hidden">
          <img
            src="/images/editorial-crimson-silk.jpg"
            alt="Millonlook Pebbled Calfskin and Crimson Silk Atelier Craftsmanship"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Curated Recommendations */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="font-editorial text-3xl font-light text-[#111111]">
            Complete the Silhouette
          </h2>
          <Link
            href="/bags"
            className="micro-label text-[#111111] border-b border-[#111111] pb-0.5 hover:text-[#9E121D] hover:border-[#9E121D] transition-colors"
          >
            All Bags
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {relatedProducts.map((item) => (
            <ProductCard key={item.slug} product={item} />
          ))}
        </div>
      </section>

      {/* Sticky Mobile Add-To-Cart & Buy Now Bar */}
      <div className="lg:hidden sticky bottom-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E7E3DD] px-4 py-3 flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[11px] tracking-[0.12em] uppercase font-medium text-[#111111] truncate">
            {product.name}
          </p>
          <p className="text-[11px] text-[#6B6B6B] truncate">
            {activeVariant.colorName} • {formatPrice(product.price)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAddToCart}
            className="border border-[#111111] bg-white text-[#111111] micro-label px-3.5 py-3 hover:bg-[#F7F5F2] transition-colors cursor-pointer"
          >
            Add
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="bg-[#111111] text-white micro-label px-4 py-3 hover:bg-[#9E121D] transition-colors cursor-pointer"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
