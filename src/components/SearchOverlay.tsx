"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export function SearchOverlay() {
  const { isSearchOpen, closeSearch, catalogProducts } = useStore();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      const id = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(id);
    }
  }, [isSearchOpen]);

  const handleClose = () => {
    setQuery("");
    closeSearch();
  };

  if (!isSearchOpen) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? catalogProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.silhouette.toLowerCase().includes(trimmed) ||
          (p.brandLine || "").toLowerCase().includes(trimmed) ||
          p.categoryLabel.toLowerCase().includes(trimmed) ||
          p.shortTagline.toLowerCase().includes(trimmed) ||
          p.variants.some(
            (v) =>
              v.colorName.toLowerCase().includes(trimmed) ||
              v.editionLabel.toLowerCase().includes(trimmed)
          )
      )
    : catalogProducts.slice(0, 4);

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={handleClose}
      />
      <div className="relative z-10 bg-white border-b border-[#E7E3DD] px-6 sm:px-10 py-8 shadow-xl max-h-[85vh] overflow-y-auto">
        <div className="max-w-[1400px] mx-auto">
          {/* Search Input Bar */}
          <div className="flex items-center gap-4 border-b border-[#111111] pb-3">
            <Search className="w-4 h-4 text-[#6B6B6B]" strokeWidth={1.5} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search silhouettes, colors, or leather editions (e.g. Luna, Crimson, Taupe)..."
              className="flex-1 text-sm sm:text-base text-[#111111] placeholder:text-[#6B6B6B] bg-transparent focus:outline-none"
            />
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close search"
              className="p-1 text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.4} />
            </button>
          </div>

          {/* Quick Suggested Queries */}
          <div className="flex flex-wrap items-center gap-3 mt-4 mb-8">
            <span className="micro-label text-[#6B6B6B]">Popular:</span>
            {["Luna", "Crimson", "Vela", "Solis", "Obsidian", "Totes"].map(
              (term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="text-[11px] tracking-[0.1em] uppercase border border-[#E7E3DD] px-3 py-1 hover:border-[#111111] transition-colors cursor-pointer"
                >
                  {term}
                </button>
              )
            )}
          </div>

          {/* Results */}
          {matches.length === 0 ? (
            <p className="text-sm text-[#6B6B6B] py-8 text-center">
              No pieces matched &ldquo;{query}&rdquo;. Try searching for Luna,
              Vela, Solis, or Crimson.
            </p>
          ) : (
            <div>
              <p className="micro-label text-[#6B6B6B] mb-4">
                {trimmed ? `${matches.length} Pieces Found` : "Signature Pieces"}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {matches.slice(0, 4).map((product) => (
                  <Link
                    key={product.slug}
                    href={`/bags/${product.slug}`}
                    onClick={handleClose}
                    className="group block"
                  >
                    <div className="aspect-[4/5] bg-[#F7F5F2] overflow-hidden mb-2.5">
                      <img
                        src={product.variants[0].image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <h4 className="text-[11px] tracking-[0.12em] uppercase text-[#111111] font-medium">
                      {product.name}
                    </h4>
                    <p className="text-[10px] tracking-[0.08em] uppercase text-[#6B6B6B]">
                      {product.variants[0].editionLabel}
                    </p>
                    <p className="text-[11px] text-[#111111] mt-0.5">
                      {formatPrice(product.price)}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
