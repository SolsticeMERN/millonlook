"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";

export function HomeCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { catalogProducts } = useStore();

  const scrollByAmount = (dir: -1 | 1) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir * 360,
      behavior: "smooth",
    });
  };

  const featured = catalogProducts.slice(0, 6);

  return (
    <section className="bg-[#5C1118] text-white py-14 sm:py-20 px-6 sm:px-10 lg:px-14">
      <div className="max-w-[1600px] mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="micro-label text-white/70 mb-1.5">
              Curated House Edit
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-light tracking-wide">
              Signature Leather Editions
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label="Scroll featured left"
              className="w-9 h-9 border border-white/25 flex items-center justify-center hover:bg-white hover:text-[#5C1118] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.4} />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label="Scroll featured right"
              className="w-9 h-9 border border-white/25 flex items-center justify-center hover:bg-white hover:text-[#5C1118] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.4} />
            </button>
          </div>
        </div>

        {/* 6-Card Carousel on Crisp White Card Surfaces */}
        <div
          ref={scrollRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {featured.map((product) => (
            <div
              key={product.slug}
              className="min-w-[230px] sm:min-w-[250px] lg:min-w-[calc((100%-100px)/6)] flex-1 snap-start"
            >
              <div className="bg-white p-3 sm:p-4 text-[#111111]">
                <ProductCard product={product} cardSurface="white" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/bags"
            className="inline-block micro-label text-white border-b border-white/60 pb-1 hover:border-white transition-colors"
          >
            View All Handbags
          </Link>
        </div>
      </div>
    </section>
  );
}
