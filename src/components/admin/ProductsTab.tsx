"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { BagCategory, CATEGORY_LABELS, formatPrice } from "@/data/catalog";
import { AdminProduct } from "@/components/admin/types";

interface VariantDraft {
  id?: string;
  sku: string;
  colorName: string;
  editionLabel: string;
  colorHex: string;
  leatherFinish: "Textured Calfskin" | "Smooth Calfskin" | "Full-Grain Grained";
  image: string;
  stockQty: number;
  lowStockThreshold: number;
}

interface ProductsTabProps {
  products: AdminProduct[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const BRAND_SUGGESTIONS = [
  "Chrisbella",
  "Sufei",
  "Classic",
  "LV Inspired",
  "Dior Inspired",
  "Prada Inspired",
  "Vogue",
  "Millonlook Atelier",
];

const GRADE_OPTIONS = [
  "China Imported",
  "First Master Copy",
  "Atelier Edition",
];

export function ProductsTab({
  products,
  onRefresh,
  onNotify,
}: ProductsTabProps) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  // Form fields
  const [name, setName] = useState("");
  const [silhouette, setSilhouette] = useState("");
  const [brandLine, setBrandLine] = useState("Chrisbella");
  const [qualityGrade, setQualityGrade] = useState("China Imported");
  const [category, setCategory] = useState<BagCategory>("totes");
  const [price, setPrice] = useState("4500");
  const [costPrice, setCostPrice] = useState("2200");
  const [badge, setBadge] = useState<"" | "NEW IN" | "BESTSELLER">("NEW IN");
  const [shortTagline, setShortTagline] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [variants, setVariants] = useState<VariantDraft[]>([
    {
      sku: "",
      colorName: "Obsidian Black",
      editionLabel: "EDITION OBSIDIAN",
      colorHex: "#171717",
      leatherFinish: "Textured Calfskin",
      image: "/images/bag-luna-obsidian.jpg",
      stockQty: 12,
      lowStockThreshold: 3,
    },
  ]);

  const openCreateModal = () => {
    setEditingId(null);
    setName("");
    setSilhouette("");
    setBrandLine("Chrisbella");
    setQualityGrade("China Imported");
    setCategory("totes");
    setPrice("4500");
    setCostPrice("2200");
    setBadge("NEW IN");
    setShortTagline("");
    setDescription("");
    setIsActive(true);
    setVariants([
      {
        sku: "",
        colorName: "Black",
        editionLabel: "EDITION BLACK",
        colorHex: "#171717",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-luna-obsidian.jpg",
        stockQty: 15,
        lowStockThreshold: 3,
      },
    ]);
    setModalOpen(true);
  };

  const openEditModal = (p: AdminProduct) => {
    setEditingId(p.id);
    setName(p.name);
    setSilhouette(p.silhouette);
    setBrandLine(p.brandLine || "Millonlook Atelier");
    setQualityGrade(p.qualityGrade || "First Master Copy");
    setCategory(p.category);
    setPrice(String(p.price));
    setCostPrice(String(p.costPrice ?? 2200));
    setBadge(p.badge || "");
    setShortTagline(p.shortTagline);
    setDescription(p.description);
    setIsActive(p.isActive);
    setVariants(
      p.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        colorName: v.colorName,
        editionLabel: v.editionLabel,
        colorHex: v.colorHex,
        leatherFinish: v.leatherFinish,
        image: v.image,
        stockQty: v.stockQty,
        lowStockThreshold: v.lowStockThreshold,
      }))
    );
    setModalOpen(true);
  };

  const handleUploadVariantImage = async (idx: number, file: File | undefined) => {
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Image upload failed", true);
        return;
      }
      setVariants((prev) =>
        prev.map((v, i) => (i === idx ? { ...v, image: data.url } : v))
      );
      onNotify("Product photo uploaded.");
    } catch {
      onNotify("Upload failed.", true);
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        silhouette: silhouette || name,
        brandLine,
        qualityGrade,
        category,
        price: Number(price),
        costPrice: Number(costPrice || 0),
        badge: badge || "",
        shortTagline,
        description,
        isActive,
        variants: variants.map((v) => ({
          ...v,
          galleryImages: [v.image],
        })),
      };

      const res = await fetch(
        editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Could not save product.", true);
        return;
      }

      onNotify(
        editingId
          ? "Product updated and synced to storefront."
          : "New handbag uploaded and live on storefront!"
      );
      setModalOpen(false);
      await onRefresh();
    } catch {
      onNotify("Network error while saving product.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (p: AdminProduct) => {
    if (!confirm(`Delete "${p.name}" from Millonlook catalog?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      onNotify(data.error || "Failed to delete product.", true);
      return;
    }
    onNotify(`${p.name} deleted.`);
    await onRefresh();
  };

  const handleToggleActive = async (p: AdminProduct) => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !p.isActive }),
    });
    if (!res.ok) {
      onNotify("Could not toggle visibility.", true);
      return;
    }
    onNotify(p.isActive ? `${p.name} hidden from store.` : `${p.name} published live.`);
    await onRefresh();
  };

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.brandLine.toLowerCase().includes(q) ||
      p.qualityGrade.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Action Bar */}
      <div className="bg-white border border-[#E7E3DD] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-[#6B6B6B] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bag name, brand (Chrisbella, LV, Dior), or grade..."
            className="w-full border border-[#E7E3DD] pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#111111]"
          />
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="bg-[#9E121D] text-white micro-label px-5 py-3 hover:bg-[#111111] transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Upload New Bag</span>
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-[#E7E3DD] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-[#E7E3DD] bg-[#F7F5F2] text-[10px] tracking-[0.14em] uppercase text-[#6B6B6B]">
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-4">Brand / Grade</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Price (BDT)</th>
              <th className="py-3 px-4">Variants &amp; Stock</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E3DD] text-xs">
            {filtered.map((p) => {
              const totalStock = p.variants.reduce((s, v) => s + v.stockQty, 0);
              return (
                <tr key={p.id} className="hover:bg-[#F7F5F2]/40">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.variants[0]?.image || "/images/bag-luna-camel.jpg"}
                        alt={p.name}
                        className="w-12 h-14 object-cover bg-[#F7F5F2] border border-[#E7E3DD] shrink-0"
                      />
                      <div>
                        <p className="font-medium text-[#111111]">
                          {p.name}{" "}
                          {p.badge && (
                            <span className="ml-1 text-[9px] uppercase px-1.5 py-0.5 bg-[#9E121D]/10 text-[#9E121D]">
                              {p.badge}
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#6B6B6B] line-clamp-1 max-w-[230px]">
                          {p.shortTagline}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#111111]">{p.brandLine}</p>
                    <p className="text-[11px] text-[#6B6B6B]">{p.qualityGrade}</p>
                  </td>
                  <td className="py-3 px-4 text-[#6B6B6B]">{p.categoryLabel}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#111111]">
                      {formatPrice(p.price)}
                    </p>
                    <p className="text-[10px] text-emerald-700">
                      Cost {formatPrice(p.costPrice ?? 2200)} (+
                      {formatPrice(Math.max(0, p.price - (p.costPrice ?? 2200)))})
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#111111]">
                      {totalStock} pcs total
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      {p.variants.map((v) => (
                        <span
                          key={v.id}
                          title={`${v.colorName}: ${v.stockQty} pcs`}
                          className="inline-flex items-center gap-1 text-[10px] border border-[#E7E3DD] px-1.5 py-0.5"
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: v.colorHex }}
                          />
                          {v.stockQty}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(p)}
                      className={`text-[10px] tracking-[0.12em] uppercase px-2.5 py-1 border cursor-pointer ${
                        p.isActive
                          ? "border-emerald-700/30 bg-emerald-50 text-emerald-800"
                          : "border-[#E7E3DD] bg-[#F7F5F2] text-[#6B6B6B]"
                      }`}
                    >
                      {p.isActive ? "Live" : "Hidden"}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/bags/${p.slug}`}
                        target="_blank"
                        className="p-1.5 border border-[#E7E3DD] hover:border-[#111111] text-[#6B6B6B] hover:text-[#111111]"
                        title="View on storefront"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="p-1.5 border border-[#E7E3DD] hover:border-[#111111] text-[#111111] cursor-pointer"
                        title="Edit bag"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p)}
                        className="p-1.5 border border-[#E7E3DD] hover:border-[#9E121D] text-[#9E121D] cursor-pointer"
                        title="Delete bag"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Product Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]">
          <div className="bg-white border border-[#E7E3DD] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-5 top-5 p-1 text-[#6B6B6B] hover:text-[#111111] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-editorial text-3xl text-[#111111] mb-1">
              {editingId ? "Edit Bag & Stock" : "Upload New Handbag"}
            </h2>
            <p className="text-xs text-[#6B6B6B] mb-6">
              Add China-imported originals (Chrisbella, Sufei, Classic) or 1:1
              first master copy editions with photos and variant stock.
            </p>

            <form onSubmit={handleSaveProduct} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. CHRISBELLA NOIR TOTE"
                    className="w-full border border-[#E7E3DD] px-3 py-2.5 focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Selling Price (BDT ৳) *
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full border border-[#E7E3DD] px-3 py-2.5 focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Wholesale Cost (BDT ৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    className="w-full border border-[#E7E3DD] px-3 py-2.5 focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as BagCategory)}
                    className="w-full border border-[#E7E3DD] px-3 py-2.5 bg-white focus:outline-none focus:border-[#111111]"
                  >
                    {(Object.keys(CATEGORY_LABELS) as (BagCategory | "all")[])
                      .filter((k) => k !== "all")
                      .map((cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_LABELS[cat]}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Brand / House Line
                  </label>
                  <input
                    list="brand-suggestions"
                    value={brandLine}
                    onChange={(e) => setBrandLine(e.target.value)}
                    className="w-full border border-[#E7E3DD] px-3 py-2.5 focus:outline-none focus:border-[#111111]"
                  />
                  <datalist id="brand-suggestions">
                    {BRAND_SUGGESTIONS.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Quality Grade
                  </label>
                  <select
                    value={qualityGrade}
                    onChange={(e) => setQualityGrade(e.target.value)}
                    className="w-full border border-[#E7E3DD] px-3 py-2.5 bg-white focus:outline-none focus:border-[#111111]"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block micro-label text-[#6B6B6B] mb-1">
                    Badge
                  </label>
                  <select
                    value={badge}
                    onChange={(e) =>
                      setBadge(e.target.value as "" | "NEW IN" | "BESTSELLER")
                    }
                    className="w-full border border-[#E7E3DD] px-3 py-2.5 bg-white focus:outline-none focus:border-[#111111]"
                  >
                    <option value="">None</option>
                    <option value="NEW IN">NEW IN</option>
                    <option value="BESTSELLER">BESTSELLER</option>
                  </select>
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="accent-[#111111]"
                    />
                    <span className="text-xs text-[#111111]">
                      Published Live on Website
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Short Tagline *
                </label>
                <input
                  type="text"
                  required
                  value={shortTagline}
                  onChange={(e) => setShortTagline(e.target.value)}
                  placeholder="e.g. Imported structured tote with gold hardware & matching pouch"
                  className="w-full border border-[#E7E3DD] px-3 py-2.5 focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe material, compartments, strap, and craftsmanship..."
                  className="w-full border border-[#E7E3DD] px-3 py-2.5 focus:outline-none focus:border-[#111111]"
                />
              </div>

              {/* Variants & Photo Uploads */}
              <div className="pt-3 border-t border-[#E7E3DD]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="micro-label text-[#111111]">
                    Color Variants, Uploaded Photos &amp; Stock
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => [
                        ...prev,
                        {
                          sku: "",
                          colorName: "Camel",
                          editionLabel: "EDITION CAMEL",
                          colorHex: "#A8744B",
                          leatherFinish: "Textured Calfskin",
                          image: "/images/bag-luna-camel.jpg",
                          stockQty: 10,
                          lowStockThreshold: 3,
                        },
                      ])
                    }
                    className="text-[11px] text-[#9E121D] hover:text-[#111111] font-medium cursor-pointer"
                  >
                    + Add Color Shade
                  </button>
                </div>

                <div className="space-y-3">
                  {variants.map((v, idx) => (
                    <div
                      key={idx}
                      className="border border-[#E7E3DD] bg-[#F7F5F2]/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="micro-label text-[#6B6B6B]">
                          Variant #{idx + 1}
                        </span>
                        {variants.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setVariants((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            className="text-[11px] text-[#9E121D] cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase text-[#6B6B6B] mb-1">
                            Color Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={v.colorName}
                            onChange={(e) =>
                              setVariants((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, colorName: e.target.value }
                                    : item
                                )
                              )
                            }
                            className="w-full border border-[#E7E3DD] bg-white px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase text-[#6B6B6B] mb-1">
                            Color Hex
                          </label>
                          <div className="flex items-center gap-2 border border-[#E7E3DD] bg-white px-2 py-1.5">
                            <input
                              type="color"
                              value={v.colorHex}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, colorHex: e.target.value }
                                      : item
                                  )
                                )
                              }
                              className="w-6 h-6 cursor-pointer border-0 bg-transparent"
                            />
                            <span className="text-[11px]">{v.colorHex}</span>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase text-[#6B6B6B] mb-1">
                            Stock Qty *
                          </label>
                          <input
                            type="number"
                            min={0}
                            required
                            value={v.stockQty}
                            onChange={(e) =>
                              setVariants((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        stockQty: Number(e.target.value),
                                      }
                                    : item
                                )
                              )
                            }
                            className="w-full border border-[#E7E3DD] bg-white px-2.5 py-2"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase text-[#6B6B6B] mb-1">
                            SKU
                          </label>
                          <input
                            type="text"
                            value={v.sku}
                            onChange={(e) =>
                              setVariants((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, sku: e.target.value }
                                    : item
                                )
                              )
                            }
                            placeholder="Auto"
                            className="w-full border border-[#E7E3DD] bg-white px-2.5 py-2"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <img
                          src={v.image}
                          alt={v.colorName}
                          className="w-14 h-16 object-cover border border-[#E7E3DD] bg-white shrink-0"
                        />
                        <div className="flex-1">
                          <label className="block text-[10px] uppercase text-[#6B6B6B] mb-1">
                            Product Image Path or Upload File
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={v.image}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, image: e.target.value }
                                      : item
                                  )
                                )
                              }
                              className="flex-1 border border-[#E7E3DD] bg-white px-2.5 py-2 text-xs"
                            />
                            <label className="border border-[#111111] bg-white px-3 py-2 micro-label flex items-center gap-1.5 cursor-pointer hover:bg-[#111111] hover:text-white transition-colors">
                              <Upload className="w-3.5 h-3.5" />
                              <span>
                                {uploadingIdx === idx ? "Uploading..." : "Upload Photo"}
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/avif"
                                className="hidden"
                                onChange={(e) =>
                                  handleUploadVariantImage(idx, e.target.files?.[0])
                                }
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E7E3DD] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="border border-[#E7E3DD] px-6 py-3 micro-label text-[#6B6B6B] hover:border-[#111111] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#111111] text-white px-8 py-3 micro-label hover:bg-[#9E121D] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Publish Product Live"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
