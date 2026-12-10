import { NextRequest, NextResponse } from "next/server";
import { BagCategory, CATEGORY_LABELS } from "@/data/catalog";
import { requireStaff } from "@/lib/auth";
import { slugify } from "@/lib/crypto";
import { getAllProducts, getDb } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { staff, error } = await requireStaff("products", req);
  if (error) return error;

  const { id } = await context.params;
  const productId = Number(id);
  if (!productId) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      silhouette?: string;
      brandLine?: string;
      qualityGrade?: string;
      category?: BagCategory;
      price?: number;
      costPrice?: number;
      badge?: "NEW IN" | "BESTSELLER" | "" | null;
      shortTagline?: string;
      description?: string;
      isActive?: boolean;
      variants?: {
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
      }[];
    };

    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(productId) as Record<string, unknown> | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const now = new Date().toISOString();
    const category = (body.category || existing.category) as BagCategory;
    const categoryLabel = CATEGORY_LABELS[category] || String(existing.category_label);
    const name = body.name?.trim()
      ? body.name.trim().toUpperCase()
      : String(existing.name);

    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(
        `UPDATE products
         SET name = ?, silhouette = ?, brand_line = ?, quality_grade = ?,
             category = ?, category_label = ?, price = ?, cost_price = ?, badge = ?,
             short_tagline = ?, description = ?, is_active = ?, updated_at = ?
         WHERE id = ?`
      ).run(
        name,
        (body.silhouette || String(existing.silhouette)).trim(),
        (body.brandLine || String(existing.brand_line)).trim(),
        (body.qualityGrade || String(existing.quality_grade)).trim(),
        category,
        categoryLabel,
        body.price !== undefined ? Math.max(100, Math.round(body.price)) : Number(existing.price),
        body.costPrice !== undefined ? Math.max(0, Math.round(body.costPrice)) : Number(existing.cost_price ?? 2200),
        body.badge === "" ? null : body.badge !== undefined ? body.badge : existing.badge,
        (body.shortTagline ?? String(existing.short_tagline)).trim(),
        (body.description ?? String(existing.description)).trim(),
        body.isActive !== undefined ? (body.isActive ? 1 : 0) : Number(existing.is_active),
        now,
        productId
      );

      if (body.variants && body.variants.length > 0) {
        const currentVariants = db
          .prepare("SELECT id, stock_qty FROM product_variants WHERE product_id = ?")
          .all(productId) as { id: string; stock_qty: number }[];
        const oldStockMap = new Map(
          currentVariants.map((cv) => [cv.id, Number(cv.stock_qty)])
        );
        const keepIds: string[] = [];

        const upsertVariant = db.prepare(`
          INSERT INTO product_variants (
            id, product_id, sku, color_name, edition_label, color_hex, leather_finish,
            image, gallery_images_json, stock_qty, low_stock_threshold, in_stock,
            shipping_note, sort_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            sku = excluded.sku,
            color_name = excluded.color_name,
            edition_label = excluded.edition_label,
            color_hex = excluded.color_hex,
            leather_finish = excluded.leather_finish,
            image = excluded.image,
            gallery_images_json = excluded.gallery_images_json,
            stock_qty = excluded.stock_qty,
            low_stock_threshold = excluded.low_stock_threshold,
            in_stock = excluded.in_stock,
            shipping_note = excluded.shipping_note,
            sort_order = excluded.sort_order
        `);

        const insertMove = db.prepare(`
          INSERT INTO stock_movements (variant_id, product_name, delta, new_qty, reason, actor_name, created_at)
          VALUES (?, ?, ?, ?, 'manual_adjust', ?, ?)
        `);

        body.variants.forEach((v, idx) => {
          const varId =
            v.id?.trim() ||
            `${String(existing.slug)}-${slugify(v.colorName)}-${Math.floor(100 + Math.random() * 899)}`;
          keepIds.push(varId);
          const nextStock = Math.max(0, Math.round(Number(v.stockQty ?? 0)));
          const prevStock = oldStockMap.get(varId) ?? 0;
          const image = v.image?.trim() || "/images/bag-luna-camel.jpg";
          const gallery =
            v.galleryImages && v.galleryImages.length > 0 ? v.galleryImages : [image];

          upsertVariant.run(
            varId,
            productId,
            v.sku?.trim() || `ML-${varId.slice(0, 8).toUpperCase()}`,
            v.colorName.trim(),
            (v.editionLabel || `EDITION ${v.colorName}`).trim().toUpperCase(),
            v.colorHex || "#171717",
            v.leatherFinish || "Textured Calfskin",
            image,
            JSON.stringify(gallery),
            nextStock,
            Math.max(1, Math.round(Number(v.lowStockThreshold ?? 3))),
            nextStock > 0 ? 1 : 0,
            v.shippingNote?.trim() || "In stock — Cash on Delivery across Bangladesh",
            idx
          );

          if (nextStock !== prevStock) {
            insertMove.run(
              varId,
              `${name} — ${v.colorName.trim()}`,
              nextStock - prevStock,
              nextStock,
              staff.fullName,
              now
            );
          }
        });

        for (const oldVar of currentVariants) {
          if (!keepIds.includes(oldVar.id)) {
            db.prepare("DELETE FROM product_variants WHERE id = ?").run(oldVar.id);
          }
        }
      }

      db.exec("COMMIT");
      const updated = getAllProducts(true).find((p) => p.id === productId);
      return NextResponse.json({ product: updated });
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireStaff("products", req);
  if (error) return error;

  const { id } = await context.params;
  const productId = Number(id);
  if (!productId) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  const db = getDb();
  const res = db.prepare("DELETE FROM products WHERE id = ?").run(productId);
  if (res.changes === 0) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
