"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Heart, ShoppingBag } from "lucide-react";
import { BagProduct, formatPrice } from "@/data/catalog";
import {
  LiveCatalogProduct,
  LiveCatalogVariant,
  useIsMounted,
  useStore,
} from "@/context/StoreContext";

interface ProductCardProps {
  product: BagProduct | LiveCatalogProduct;
  cardSurface?: "alabaster" | "white";
}

export function ProductCard({
  product,
  cardSurface = "alabaster",
}: ProductCardProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const mounted = useIsMounted();

  const activeVariant = (product.variants[activeIdx] ??
    product.variants[0]) as LiveCatalogVariant;
  const saved = mounted && isWishlisted(product.slug);

  const liveProduct = product as LiveCatalogProduct;
  const stockQty =
    typeof activeVariant.stockQty === "number" ? activeVariant.stockQty : undefined;
  const lowThreshold = activeVariant.lowStockThreshold ?? 3;
  const isOutOfStock =
    activeVariant.inStock === false || stockQty === 0;
  const isLowStock =
    !isOutOfStock &&
    typeof stockQty === "number" &&
    stockQty > 0 &&
    stockQty <= lowThreshold;

  const secondaryImage = activeVariant.galleryImages?.find(
    (img) => img && img !== activeVariant.image
  );

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    addToCart({
      productSlug: product.slug,
      variantId: activeVariant.id,
      name: product.name,
      editionLabel: activeVariant.editionLabel,
      colorName: activeVariant.colorName,
      price: product.price,
      image: activeVariant.image,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group flex flex-col">
      {/* Studio Image Surface */}
      <div
        className={`relative aspect-[4/5] w-full overflow-hidden ${
          cardSurface === "white" ? "bg-white" : "bg-[#F7F5F2]"
        }`}
      >
        {/* Status / Edition Badge */}
        {isOutOfStock ? (
          <span className="absolute top-3 left-3 z-10 text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 bg-[#111111] text-white">
            Sold Out
          </span>
        ) : isLowStock ? (
          <span className="absolute top-3 left-3 z-10 text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 bg-[#9E121D] text-white">
            Only {stockQty} Left
          </span>
        ) : product.badge ? (
          <span
            className={`absolute top-3 left-3 z-10 text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 ${
              product.badge === "NEW IN"
                ? "text-[#9E121D] bg-white/85"
                : "text-[#6B6B6B] bg-white/75"
            }`}
          >
            {product.badge}
          </span>
        ) : null}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist({
              productSlug: product.slug,
              variantId: activeVariant.id,
              name: product.name,
              editionLabel: activeVariant.editionLabel,
              price: product.price,
              image: activeVariant.image,
            });
          }}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 z-10 p-1.5 transition-opacity cursor-pointer ${
            saved
              ? "opacity-100 text-[#9E121D]"
              : "opacity-0 group-hover:opacity-100 text-[#111111]/70 hover:text-[#111111]"
          }`}
        >
          <Heart
            className="w-4 h-4"
            strokeWidth={1.4}
            fill={saved ? "#9E121D" : "none"}
          />
        </button>

        <Link
          href={`/bags/${product.slug}?variant=${activeVariant.id}`}
          className="block w-full h-full relative"
        >
          <img
            src={activeVariant.image}
            alt={`${product.name} — ${activeVariant.colorName}`}
            className={`w-full h-full object-cover object-center transition-all duration-700 ease-out ${
              secondaryImage
                ? "group-hover:opacity-0"
                : "group-hover:scale-[1.035]"
            }`}
          />
          {secondaryImage && (
            <img
              src={secondaryImage}
              alt={`${product.name} — Alternate view`}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-700 ease-out"
            />
          )}
        </Link>

        {/* Quick Add Bar */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={isOutOfStock}
          className={`absolute inset-x-3 bottom-3 z-10 py-2.5 px-3 text-[10px] tracking-[0.14em] uppercase flex items-center justify-center gap-1.5 transition-all duration-300 ${
            isOutOfStock
              ? "bg-[#E7E3DD]/95 text-[#6B6B6B] cursor-not-allowed opacity-0 group-hover:opacity-100"
              : justAdded
                ? "bg-[#111111] text-white opacity-100 cursor-pointer"
                : "bg-white/95 text-[#111111] border border-[#E7E3DD] hover:bg-[#111111] hover:text-white hover:border-[#111111] sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 cursor-pointer"
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3 h-3" strokeWidth={1.6} />
              <span>Added to Bag</span>
            </>
          ) : isOutOfStock ? (
            <span>Out of Stock</span>
          ) : (
            <>
              <ShoppingBag className="w-3 h-3" strokeWidth={1.5} />
              <span>Quick Add</span>
            </>
          )}
        </button>
      </div>

      {/* Product Meta */}
      <div className="pt-3.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link href={`/bags/${product.slug}?variant=${activeVariant.id}`}>
            <h3 className="text-[11px] tracking-[0.12em] uppercase text-[#111111] font-medium hover:text-[#9E121D] transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="text-[10px] tracking-[0.08em] uppercase text-[#6B6B6B] mt-0.5 truncate">
            {liveProduct.brandLine
              ? `${liveProduct.brandLine} • ${activeVariant.colorName}`
              : activeVariant.editionLabel}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-[11px] tracking-[0.06em] text-[#111111]">
              {formatPrice(product.price)}
            </p>
            {liveProduct.qualityGrade && (
              <span className="text-[9px] tracking-[0.08em] uppercase text-[#8E1B26] border border-[#E7E3DD] px-1.5 py-0.5">
                {liveProduct.qualityGrade}
              </span>
            )}
          </div>
        </div>

        {/* Subtle Color Swatch Dots */}
        {product.variants.length > 1 && (
          <div className="flex items-center gap-1.5 pt-1 shrink-0">
            {product.variants.map((variant, idx) => (
              <button
                key={variant.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Preview ${variant.colorName}`}
                title={variant.colorName}
                className={`w-2.5 h-2.5 rounded-full transition-transform cursor-pointer ${
                  idx === activeIdx
                    ? "ring-1 ring-[#111111] ring-offset-2 scale-105"
                    : "opacity-75 hover:opacity-100"
                }`}
                style={{ backgroundColor: variant.colorHex }}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
