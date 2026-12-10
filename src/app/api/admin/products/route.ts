import { NextRequest, NextResponse } from "next/server";
import { BagCategory, CATEGORY_LABELS } from "@/data/catalog";
import { requireStaff } from "@/lib/auth";
import { slugify } from "@/lib/crypto";
import { getAllProducts, getDb } from "@/lib/db";

interface VariantInput {
  id?: string;
  sku?: string;
  colorName: string;
  editionLabel?: string;
  colorHex: string;
  leatherFinish?: "Textured Calfskin" | "Smooth Calfskin" | "Full-Grain Grained";
  image: string;
  galleryImages?: string[];
  stockQty: number;
  lowStockThreshold?: number;
  shippingNote?: string;
}

export async function GET() {
  const { error } = await requireStaff("products");
  if (error) return error;

  const products = getAllProducts(true);
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const { staff, error } = await requireStaff("products", req);
  if (error) return error;

  try {
    const body = (await req.json()) as {
      name?: string;
      slug?: string;
      silhouette?: string;
      brandLine?: string;
      qualityGrade?: string;
      category?: BagCategory;
      price?: number;
      costPrice?: number;
      badge?: "NEW IN" | "BESTSELLER" | "" | null;
      shortTagline?: string;
      description?: string;
      details?: string[];
      dimensions?: {
        size?: string;
        weight?: string;
        strapDrop?: string;
        origin?: string;
      };
      care?: string;
      editorialImages?: string[];
      isActive?: boolean;
      variants?: VariantInput[];
    };

    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Product name is required." },
        { status: 400 }
      );
    }

    const category: BagCategory = body.category || "totes";
    const categoryLabel = CATEGORY_LABELS[category] || "Bags";
    const price = Math.max(100, Math.round(Number(body.price || 0)));
    const costPrice = Math.max(0, Math.round(Number(body.costPrice ?? 2200)));
    if (!price) {
      return NextResponse.json(
        { error: "Valid product price in BDT is required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(body.slug?.trim() || body.name.trim());
    const db = getDb();
    let finalSlug = baseSlug || `bag-${Date.now()}`;
    const clash = db
      .prepare("SELECT id FROM products WHERE slug = ?")
      .get(finalSlug);
    if (clash) {
      finalSlug = `${finalSlug}-${Math.floor(100 + Math.random() * 899)}`;
    }

    const variants = (body.variants || []).filter((v) => v.colorName?.trim());
    if (variants.length === 0) {
      return NextResponse.json(
        { error: "Add at least one color variant with an image and stock quantity." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const details =
      body.details && body.details.length > 0
        ? body.details.filter(Boolean)
        : ["Imported high-grade structured construction", "Quality-checked before Dhaka dispatch"];

    const dimensions = {
      size: body.dimensions?.size || "28 × 22 × 12 cm",
      weight: body.dimensions?.weight || "580 g",
      strapDrop: body.dimensions?.strapDrop || "22 cm + detachable crossbody",
      origin: body.dimensions?.origin || "Curated for Millonlook Bangladesh",
    };

    const editorialImages =
      body.editorialImages && body.editorialImages.length > 0
        ? body.editorialImages
        : [variants[0].image || "/images/bento-feature.jpg"];

    db.exec("BEGIN IMMEDIATE");
    try {
      const prodRes = db
        .prepare(
          `INSERT INTO products (
            slug, name, silhouette, brand_line, quality_grade, category, category_label,
            price, cost_price, badge, short_tagline, description, details_json, dimensions_json,
            care, editorial_images_json, is_active, sort_order, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
        )
        .run(
          finalSlug,
          body.name.trim().toUpperCase(),
          (body.silhouette || body.name).trim(),
          (body.brandLine || "Millonlook Atelier").trim(),
          (body.qualityGrade || "First Master Copy").trim(),
          category,
          categoryLabel,
          price,
          costPrice,
          body.badge ? body.badge : null,
          (body.shortTagline || "Curated handbag in structured finish").trim(),
          (body.description || body.shortTagline || "Hand-inspected Millonlook edition.").trim(),
          JSON.stringify(details),
          JSON.stringify(dimensions),
          (body.care || "Store inside dust bag away from direct moisture.").trim(),
          JSON.stringify(editorialImages),
          body.isActive === false ? 0 : 1,
          now,
          now
        );

      const productId = Number(prodRes.lastInsertRowid);
      const insertVar = db.prepare(`
        INSERT INTO product_variants (
          id, product_id, sku, color_name, edition_label, color_hex, leather_finish,
          image, gallery_images_json, stock_qty, low_stock_threshold, in_stock,
          shipping_note, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const insertMove = db.prepare(`
        INSERT INTO stock_movements (variant_id, product_name, delta, new_qty, reason, actor_name, created_at)
        VALUES (?, ?, ?, ?, 'restock', ?, ?)
      `);

      variants.forEach((v, idx) => {
        const varId =
          v.id?.trim() ||
          `${finalSlug}-${slugify(v.colorName)}-${Math.floor(100 + Math.random() * 899)}`;
        const stockQty = Math.max(0, Math.round(Number(v.stockQty ?? 0)));
        const image = v.image?.trim() || "/images/bag-luna-camel.jpg";
        const gallery =
          v.galleryImages && v.galleryImages.length > 0
            ? v.galleryImages
            : [image];
        const sku =
          v.sku?.trim() ||
          `ML-${finalSlug.slice(0, 3).toUpperCase()}-${idx + 1}${Math.floor(10 + Math.random() * 89)}`;

        insertVar.run(
          varId,
          productId,
          sku,
          v.colorName.trim(),
          (v.editionLabel || `EDITION ${v.colorName}`).trim().toUpperCase(),
          v.colorHex || "#171717",
          v.leatherFinish || "Textured Calfskin",
          image,
          JSON.stringify(gallery),
          stockQty,
          Math.max(1, Math.round(Number(v.lowStockThreshold ?? 3))),
          stockQty > 0 ? 1 : 0,
          v.shippingNote?.trim() || "In stock — Cash on Delivery across Bangladesh",
          idx
        );
        if (stockQty > 0) {
          insertMove.run(
            varId,
            `${body.name?.trim().toUpperCase()} — ${v.colorName.trim()}`,
            stockQty,
            stockQty,
            staff.fullName,
            now
          );
        }
      });

      db.exec("COMMIT");
      const created = getAllProducts(true).find((p) => p.id === productId);
      return NextResponse.json({ product: created }, { status: 201 });
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product" },
      { status: 400 }
    );
  }
}
