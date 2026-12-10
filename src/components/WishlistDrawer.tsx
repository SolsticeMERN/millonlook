"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, Trash2, X } from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export function WishlistDrawer() {
  const {
    wishlist,
    isWishlistOpen,
    closeWishlist,
    toggleWishlist,
    addToCart,
  } = useStore();

  if (!isWishlistOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={closeWishlist}
      />
      <aside
        aria-label="Wishlist"
        className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-[#E7E3DD] flex items-center justify-between">
          <span className="micro-label text-[#111111]">
            Saved Pieces ({wishlist.length})
          </span>
          <button
            type="button"
            onClick={closeWishlist}
            aria-label="Close wishlist"
            className="p-1 text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.4} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {wishlist.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-editorial text-2xl text-[#111111] mb-2">
                No saved pieces yet
              </p>
              <p className="text-xs text-[#6B6B6B] max-w-xs leading-relaxed mb-6">
                Tap the heart icon on any handbag or edition to curate your
                personal Millonlook edit.
              </p>
              <Link
                href="/bags"
                onClick={closeWishlist}
                className="bg-[#111111] text-white micro-label px-8 py-3.5 hover:bg-[#9E121D] transition-colors"
              >
                Explore Bags
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#E7E3DD]">
              {wishlist.map((item) => (
                <li key={item.productSlug} className="py-5 first:pt-0 flex gap-4">
                  <Link
                    href={`/bags/${item.productSlug}?variant=${item.variantId}`}
                    onClick={closeWishlist}
                    className="w-24 h-28 bg-[#F7F5F2] shrink-0 overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/bags/${item.productSlug}?variant=${item.variantId}`}
                          onClick={closeWishlist}
                          className="text-xs tracking-[0.12em] uppercase text-[#111111] font-medium hover:text-[#9E121D]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[10px] tracking-[0.08em] uppercase text-[#6B6B6B] mt-0.5">
                          {item.editionLabel}
                        </p>
                        <p className="text-xs text-[#111111] mt-1">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(item)}
                        aria-label="Remove saved item"
                        className="text-[#6B6B6B] hover:text-[#9E121D] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart({
                          productSlug: item.productSlug,
                          variantId: item.variantId,
                          name: item.name,
                          editionLabel: item.editionLabel,
                          colorName: item.editionLabel,
                          price: item.price,
                          image: item.image,
                        });
                        closeWishlist();
                      }}
                      className="mt-3 inline-flex items-center justify-center gap-2 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white micro-label py-2.5 px-4 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.4} />
                      <span>Add to Bag</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
