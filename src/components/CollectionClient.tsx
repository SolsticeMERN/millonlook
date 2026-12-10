"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  BagCategory,
  CATEGORY_LABELS,
  formatPrice,
  SIGNATURE_SILHOUETTES,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";

type ColorFamily = "all" | "Camel" | "Obsidian" | "Crimson" | "Taupe";
type LeatherFinish =
  | "all"
  | "Textured Calfskin"
  | "Smooth Calfskin"
  | "Full-Grain Grained";
type SortOption = "featured" | "price-asc" | "price-desc" | "newest";

export function CollectionClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const carouselRef = useRef<HTMLDivElement>(null);
  const { catalogProducts } = useStore();

  const urlCategory = (searchParams.get("category") as BagCategory | null) || "all";
  const urlFilter = searchParams.get("filter"); // "new" | "bestseller" | null
  const urlSilhouette = searchParams.get("silhouette");
  const urlBrand = searchParams.get("brand");
  const urlGrade = searchParams.get("grade");

  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [bentoMode, setBentoMode] = useState(true);
  const [selectedColor, setSelectedColor] = useState<ColorFamily>("all");
  const [selectedFinish, setSelectedFinish] = useState<LeatherFinish>("all");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [selectedGrade, setSelectedGrade] = useState<string>("all");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [customMaxPrice, setCustomMaxPrice] = useState<number | null>(null);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const raw = localStorage.getItem("millonlook_recently_viewed_v1");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setRecentSlugs(parsed.filter((s) => typeof s === "string"));
          }
        }
      } catch {
        // Ignore storage read error
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const maxCatalogPrice = useMemo(() => {
    const highest = catalogProducts.reduce(
      (max, p) => Math.max(max, p.price),
      7000
    );
    return Math.ceil(highest / 500) * 500;
  }, [catalogProducts]);

  const effectiveMaxPrice =
    customMaxPrice !== null
      ? Math.min(customMaxPrice, maxCatalogPrice)
      : maxCatalogPrice;

  const brandOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of catalogProducts) {
      if (p.brandLine?.trim()) set.add(p.brandLine.trim());
    }
    return Array.from(set).sort();
  }, [catalogProducts]);

  const gradeOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of catalogProducts) {
      if (p.qualityGrade?.trim()) set.add(p.qualityGrade.trim());
    }
    return Array.from(set).sort();
  }, [catalogProducts]);

  const activeBrand = urlBrand || (selectedBrand !== "all" ? selectedBrand : null);
  const activeGrade = urlGrade || (selectedGrade !== "all" ? selectedGrade : null);

  const scrollSilhouettes = (dir: -1 | 1) => {
    carouselRef.current?.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  const updateUrlParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `/bags?${qs}` : "/bags");
  };

  const setCategoryParam = (cat: BagCategory | "all") => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("filter");
    params.delete("silhouette");
    if (cat === "all") {
      params.delete("category");
    } else {
      params.set("category", cat);
    }
    const qs = params.toString();
    router.push(qs ? `/bags?${qs}` : "/bags");
  };

  const setSilhouetteParam = (silhouette: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (urlSilhouette === silhouette) {
      params.delete("silhouette");
    } else {
      params.set("silhouette", silhouette);
    }
    const qs = params.toString();
    router.push(qs ? `/bags?${qs}` : "/bags");
  };

  const filteredProducts = useMemo(() => {
    const list = catalogProducts.filter((product) => {
      if (urlCategory !== "all" && product.category !== urlCategory) {
        return false;
      }
      if (urlFilter === "new" && product.badge !== "NEW IN") {
        return false;
      }
      if (urlFilter === "bestseller" && product.badge !== "BESTSELLER") {
        return false;
      }
      if (urlSilhouette && product.silhouette !== urlSilhouette) {
        return false;
      }
      if (
        activeBrand &&
        (product.brandLine || "").toLowerCase() !== activeBrand.toLowerCase()
      ) {
        return false;
      }
      if (
        activeGrade &&
        (product.qualityGrade || "").toLowerCase() !== activeGrade.toLowerCase()
      ) {
        return false;
      }
      if (product.price > effectiveMaxPrice) {
        return false;
      }
      if (inStockOnly) {
        const hasStock = product.variants.some(
          (v) => v.inStock !== false && (v.stockQty === undefined || v.stockQty > 0)
        );
        if (!hasStock) return false;
      }
      if (selectedColor !== "all") {
        const hasColor = product.variants.some(
          (v) =>
            v.colorName.toLowerCase().includes(selectedColor.toLowerCase()) ||
            (selectedColor === "Crimson" &&
              v.colorName.toLowerCase().includes("cherry"))
        );
        if (!hasColor) return false;
      }
      if (selectedFinish !== "all") {
        const hasFinish = product.variants.some(
          (v) => v.leatherFinish === selectedFinish
        );
        if (!hasFinish) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "newest") {
      return [...list].sort((a, b) => {
        const aNew = a.badge === "NEW IN" ? 1 : 0;
        const bNew = b.badge === "NEW IN" ? 1 : 0;
        if (aNew !== bNew) return bNew - aNew;
        return (b.id || 0) - (a.id || 0);
      });
    }
    return list;
  }, [
    catalogProducts,
    urlCategory,
    urlFilter,
    urlSilhouette,
    activeBrand,
    activeGrade,
    effectiveMaxPrice,
    inStockOnly,
    selectedColor,
    selectedFinish,
    sortBy,
  ]);

  const recentlyViewedProducts = useMemo(() => {
    if (recentSlugs.length === 0) return [];
    return recentSlugs
      .map((slug) => catalogProducts.find((p) => p.slug === slug))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [recentSlugs, catalogProducts]);

  const pageHeading =
    urlFilter === "new"
      ? "New Arrivals"
      : urlFilter === "bestseller"
        ? "Bestsellers"
        : urlSilhouette
          ? `${urlSilhouette} Collection`
          : activeBrand
            ? `${activeBrand} Collection`
            : activeGrade
              ? `${activeGrade} Editions`
              : CATEGORY_LABELS[urlCategory] || "Bags";

  const activeChips: { label: string; onClear: () => void }[] = [];
  if (urlCategory !== "all") {
    activeChips.push({
      label: CATEGORY_LABELS[urlCategory] || urlCategory,
      onClear: () => updateUrlParam("category", null),
    });
  }
  if (urlSilhouette) {
    activeChips.push({
      label: `Silhouette: ${urlSilhouette}`,
      onClear: () => updateUrlParam("silhouette", null),
    });
  }
  if (activeBrand) {
    activeChips.push({
      label: `Brand: ${activeBrand}`,
      onClear: () => {
        setSelectedBrand("all");
        updateUrlParam("brand", null);
      },
    });
  }
  if (activeGrade) {
    activeChips.push({
      label: `Grade: ${activeGrade}`,
      onClear: () => {
        setSelectedGrade("all");
        updateUrlParam("grade", null);
      },
    });
  }
  if (selectedColor !== "all") {
    activeChips.push({
      label: `Color: ${selectedColor}`,
      onClear: () => setSelectedColor("all"),
    });
  }
  if (selectedFinish !== "all") {
    activeChips.push({
      label: `Finish: ${selectedFinish}`,
      onClear: () => setSelectedFinish("all"),
    });
  }
  if (inStockOnly) {
    activeChips.push({
      label: "In Stock Only",
      onClear: () => setInStockOnly(false),
    });
  }
  if (effectiveMaxPrice < maxCatalogPrice) {
    activeChips.push({
      label: `Up to ${formatPrice(effectiveMaxPrice)}`,
      onClear: () => setCustomMaxPrice(null),
    });
  }

  const activeFilterCount = activeChips.length;

  const resetAllFilters = () => {
    setSelectedColor("all");
    setSelectedFinish("all");
    setSelectedBrand("all");
    setSelectedGrade("all");
    setInStockOnly(false);
    setCustomMaxPrice(null);
    setSortBy("featured");
    router.push("/bags");
  };

  const topLeftProducts = filteredProducts.slice(0, 4);
  const remainingProducts = filteredProducts.slice(4);

  return (
    <div className="bg-white min-h-screen">
      {/* Page Title & Horizontal Signature Silhouette Carousel */}
      <section className="border-b border-[#E7E3DD] pt-8 pb-6 px-4 sm:px-8 lg:px-12">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-baseline justify-between mb-6">
            <h1 className="font-editorial text-4xl sm:text-5xl font-light text-[#111111]">
              {pageHeading}
            </h1>
            <span className="micro-label text-[#6B6B6B]">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "Piece" : "Pieces"}
            </span>
          </div>

          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => scrollSilhouettes(-1)}
              aria-label="Scroll silhouettes left"
              className="hidden sm:flex items-center justify-center w-8 h-8 text-[#6B6B6B] hover:text-[#111111] shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.4} />
            </button>

            <div
              ref={carouselRef}
              className="flex-1 flex items-center justify-start lg:justify-between gap-6 sm:gap-8 overflow-x-auto no-scrollbar px-2 py-2"
            >
              {SIGNATURE_SILHOUETTES.map((item) => {
                const isActive = urlSilhouette === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setSilhouetteParam(item.name)}
                    className="group flex flex-col items-center shrink-0 cursor-pointer"
                  >
                    <div
                      className={`w-20 h-20 sm:w-24 sm:h-24 overflow-hidden bg-[#F7F5F2] transition-all ${
                        isActive
                          ? "ring-1 ring-[#111111] ring-offset-2"
                          : "opacity-90 group-hover:opacity-100"
                      }`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <span
                      className={`font-editorial italic text-sm mt-2 transition-colors ${
                        isActive
                          ? "text-[#9E121D] underline underline-offset-4"
                          : "text-[#111111] group-hover:text-[#9E121D]"
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollSilhouettes(1)}
              aria-label="Scroll silhouettes right"
              className="hidden sm:flex items-center justify-center w-8 h-8 text-[#6B6B6B] hover:text-[#111111] shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.4} />
            </button>
          </div>
        </div>
      </section>

      {/* Toolbar: Category Chips, Sort Select, Grid Toggle & FILTERS Trigger */}
      <section className="px-4 sm:px-8 lg:px-12 py-4 border-b border-[#E7E3DD]">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {(
              [
                "all",
                "totes",
                "crossbody",
                "shoulder",
                "small-leather",
                "accessories",
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryParam(cat)}
                className={`micro-label transition-colors cursor-pointer pb-0.5 ${
                  urlCategory === cat && !urlFilter
                    ? "text-[#111111] border-b border-[#111111]"
                    : "text-[#6B6B6B] hover:text-[#111111]"
                }`}
              >
                {cat === "all" ? "All" : CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 sm:gap-5 ml-auto">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-[10px] tracking-[0.12em] uppercase text-[#9E121D] hover:underline cursor-pointer"
              >
                Clear ({activeFilterCount})
              </button>
            )}

            <label className="flex items-center gap-2 text-xs text-[#6B6B6B]">
              <span className="hidden sm:inline micro-label">Sort:</span>
              <select
                aria-label="Sort handbags"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="border border-[#E7E3DD] bg-white text-[#111111] px-2.5 py-1.5 text-[11px] tracking-[0.06em] uppercase focus:outline-none focus:border-[#111111] cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="newest">New Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>

            <button
              type="button"
              onClick={() => setFilterDrawerOpen(true)}
              className="flex items-center gap-2 micro-label text-[#111111] hover:text-[#9E121D] transition-colors cursor-pointer"
            >
              <span>Filters</span>
              <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setBentoMode((prev) => !prev)}
              title={
                bentoMode
                  ? "Switch to uniform 4-column grid"
                  : "Switch to editorial bento grid"
              }
              aria-label="Toggle grid layout"
              className="hidden lg:flex items-center gap-1.5 text-[#111111] hover:text-[#9E121D] transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={1.4} />
            </button>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="max-w-[1600px] mx-auto flex flex-wrap items-center gap-2 pt-3 mt-3 border-t border-[#F1EFEA]">
            <span className="text-[10px] tracking-[0.12em] uppercase text-[#6B6B6B] mr-1">
              Active:
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F7F5F2] border border-[#E7E3DD] text-[10px] tracking-[0.08em] uppercase text-[#111111] hover:border-[#9E121D] hover:text-[#9E121D] transition-colors cursor-pointer"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3" strokeWidth={1.5} />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Product Grid */}
      <section className="px-4 sm:px-8 lg:px-12 py-8 sm:py-12 max-w-[1600px] mx-auto">
        {filteredProducts.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-editorial text-3xl text-[#111111] mb-3">
              No silhouettes match these criteria
            </p>
            <p className="text-xs text-[#6B6B6B] mb-6">
              Reset your active filters to explore the complete Millonlook collection.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="bg-[#111111] text-white micro-label px-8 py-3.5 hover:bg-[#9E121D] transition-colors cursor-pointer"
            >
              View All Handbags
            </button>
          </div>
        ) : bentoMode && filteredProducts.length >= 2 && sortBy === "featured" ? (
          <div className="space-y-10">
            {/* Editorial Asymmetric Bento Row: 2-Col Products + 2x2 Lifestyle Feature */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
              <div className="lg:col-span-2 grid grid-cols-2 gap-5">
                {topLeftProducts.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>

              <Link
                href="/bags/aurelia-atelier"
                className="lg:col-span-2 group relative min-h-[420px] lg:min-h-full bg-[#ECE9E4] overflow-hidden block"
              >
                <img
                  src="/images/bento-feature.jpg"
                  alt="Millonlook Aurelia Camel Leather & Crimson Silk Foulard"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10 bg-gradient-to-t from-black/50 via-black/15 to-transparent text-white">
                  <p className="micro-label text-white/80">
                    Atelier Still Life
                  </p>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-light mt-1">
                    Aurelia &amp; Crimson Mulberry Silk
                  </h2>
                  <span className="inline-block micro-label border-b border-white/70 pb-0.5 mt-3">
                    Discover Edition
                  </span>
                </div>
              </Link>
            </div>

            {/* Remaining Products Uniform Grid */}
            {remainingProducts.length > 0 && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
                {remainingProducts.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed Strip */}
      {recentlyViewedProducts.length > 0 && (
        <section className="px-4 sm:px-8 lg:px-12 py-12 border-t border-[#E7E3DD] bg-[#FAF9F7]">
          <div className="max-w-[1600px] mx-auto">
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <p className="micro-label text-[#9E121D] mb-1">
                  Continue Exploring
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl font-light text-[#111111]">
                  Recently Viewed Pieces
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {recentlyViewedProducts.map((product) => (
                <ProductCard
                  key={`recent-${product.slug}`}
                  product={product}
                  cardSurface="white"
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Slide-Over Filter Drawer */}
      {filterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setFilterDrawerOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-sm bg-white h-full flex flex-col justify-between p-6 overflow-y-auto shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E7E3DD]">
                <span className="micro-label text-[#111111]">
                  Filter Collection
                </span>
                <button
                  type="button"
                  onClick={() => setFilterDrawerOpen(false)}
                  aria-label="Close filters"
                  className="p-1 text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.4} />
                </button>
              </div>

              {/* Availability */}
              <div className="py-5 border-b border-[#E7E3DD]">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="micro-label text-[#111111]">
                    In Stock Ready to Ship
                  </span>
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="accent-[#9E121D] w-4 h-4"
                  />
                </label>
              </div>

              {/* Quality Grade */}
              {gradeOptions.length > 0 && (
                <div className="py-5 border-b border-[#E7E3DD]">
                  <h3 className="micro-label text-[#111111] mb-3.5">
                    Quality Grade
                  </h3>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGrade("all");
                        if (urlGrade) updateUrlParam("grade", null);
                      }}
                      className={`text-left text-xs px-3.5 py-2.5 border transition-colors cursor-pointer ${
                        !activeGrade
                          ? "border-[#111111] bg-[#F7F5F2] font-medium"
                          : "border-[#E7E3DD] hover:border-[#111111]"
                      }`}
                    >
                      All Editions
                    </button>
                    {gradeOptions.map((grade) => (
                      <button
                        key={grade}
                        type="button"
                        onClick={() => {
                          setSelectedGrade(grade);
                          if (urlGrade) updateUrlParam("grade", grade);
                        }}
                        className={`text-left text-xs px-3.5 py-2.5 border transition-colors cursor-pointer ${
                          activeGrade?.toLowerCase() === grade.toLowerCase()
                            ? "border-[#111111] bg-[#F7F5F2] font-medium"
                            : "border-[#E7E3DD] hover:border-[#111111]"
                        }`}
                      >
                        {grade}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Brand Line */}
              {brandOptions.length > 0 && (
                <div className="py-5 border-b border-[#E7E3DD]">
                  <h3 className="micro-label text-[#111111] mb-3.5">
                    Brand &amp; House Line
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBrand("all");
                        if (urlBrand) updateUrlParam("brand", null);
                      }}
                      className={`text-[11px] px-3 py-1.5 border transition-colors cursor-pointer ${
                        !activeBrand
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[#E7E3DD] hover:border-[#111111]"
                      }`}
                    >
                      All
                    </button>
                    {brandOptions.map((brand) => (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => {
                          setSelectedBrand(brand);
                          if (urlBrand) updateUrlParam("brand", brand);
                        }}
                        className={`text-[11px] px-3 py-1.5 border transition-colors cursor-pointer ${
                          activeBrand?.toLowerCase() === brand.toLowerCase()
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-[#E7E3DD] hover:border-[#111111]"
                        }`}
                      >
                        {brand}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Family */}
              <div className="py-5 border-b border-[#E7E3DD]">
                <h3 className="micro-label text-[#111111] mb-3.5">
                  Color Palette
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { label: "All Colors", val: "all", hex: "#FFFFFF" },
                      { label: "Camel", val: "Camel", hex: "#A8744B" },
                      { label: "Obsidian", val: "Obsidian", hex: "#171717" },
                      {
                        label: "Crimson / Cherry",
                        val: "Crimson",
                        hex: "#9E121D",
                      },
                      { label: "Stone Taupe", val: "Taupe", hex: "#9A8876" },
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.val}
                      type="button"
                      onClick={() => setSelectedColor(c.val)}
                      className={`flex items-center gap-2.5 border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        selectedColor === c.val
                          ? "border-[#111111] bg-[#F7F5F2]"
                          : "border-[#E7E3DD] hover:border-[#111111]"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="truncate">{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Leather Finish */}
              <div className="py-5 border-b border-[#E7E3DD]">
                <h3 className="micro-label text-[#111111] mb-3.5">
                  Leather Finish
                </h3>
                <div className="flex flex-col gap-2">
                  {(
                    [
                      "all",
                      "Textured Calfskin",
                      "Smooth Calfskin",
                      "Full-Grain Grained",
                    ] as const
                  ).map((finish) => (
                    <button
                      key={finish}
                      type="button"
                      onClick={() => setSelectedFinish(finish)}
                      className={`text-left text-xs px-3.5 py-2.5 border transition-colors cursor-pointer ${
                        selectedFinish === finish
                          ? "border-[#111111] bg-[#F7F5F2] font-medium"
                          : "border-[#E7E3DD] hover:border-[#111111]"
                      }`}
                    >
                      {finish === "all" ? "All Finishes" : finish}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Max Price */}
              <div className="py-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="micro-label text-[#111111]">Maximum Price</h3>
                  <span className="text-xs text-[#111111] font-medium">
                    Up to {formatPrice(effectiveMaxPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={2500}
                  max={maxCatalogPrice}
                  step={200}
                  value={effectiveMaxPrice}
                  onChange={(e) => setCustomMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#111111]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E7E3DD] flex gap-3">
              <button
                type="button"
                onClick={resetAllFilters}
                className="flex-1 border border-[#111111] text-[#111111] micro-label py-3.5 hover:bg-[#F7F5F2] transition-colors cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                className="flex-1 bg-[#111111] text-white micro-label py-3.5 hover:bg-[#9E121D] transition-colors cursor-pointer"
              >
                Show ({filteredProducts.length})
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
