import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getAllProducts, getDb } from "@/lib/db";

export async function GET() {
  const { error } = await requireStaff("stock");
  if (error) return error;

  const db = getDb();
  const products = getAllProducts(true);
  const movements = db
    .prepare("SELECT * FROM stock_movements ORDER BY id DESC LIMIT 40")
    .all() as Record<string, unknown>[];

  const items = products.flatMap((p) =>
    p.variants.map((v) => ({
      productId: p.id,
      productSlug: p.slug,
      productName: p.name,
      brandLine: p.brandLine,
      qualityGrade: p.qualityGrade,
      price: p.price,
      isActive: p.isActive,
      variantId: v.id,
      sku: v.sku,
      colorName: v.colorName,
      colorHex: v.colorHex,
      image: v.image,
      stockQty: v.stockQty,
      lowStockThreshold: v.lowStockThreshold,
      inStock: v.inStock,
    }))
  );

  return NextResponse.json({ items, movements });
}

export async function PATCH(req: NextRequest) {
  const { staff, error } = await requireStaff("stock", req);
  if (error) return error;

  try {
    const body = (await req.json()) as {
      variantId?: string;
      stockQty?: number;
      lowStockThreshold?: number;
      reason?: string;
    };

    if (!body.variantId) {
      return NextResponse.json(
        { error: "variantId is required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const row = db
      .prepare(
        `SELECT v.id, v.stock_qty, v.low_stock_threshold, v.color_name, p.name as product_name
         FROM product_variants v
         JOIN products p ON p.id = v.product_id
         WHERE v.id = ?`
      )
      .get(body.variantId) as Record<string, unknown> | undefined;

    if (!row) {
      return NextResponse.json({ error: "Variant not found." }, { status: 404 });
    }

    const prevQty = Number(row.stock_qty);
    const nextQty =
      body.stockQty !== undefined
        ? Math.max(0, Math.round(Number(body.stockQty)))
        : prevQty;
    const nextThreshold =
      body.lowStockThreshold !== undefined
        ? Math.max(1, Math.round(Number(body.lowStockThreshold)))
        : Number(row.low_stock_threshold);

    db.prepare(
      `UPDATE product_variants
       SET stock_qty = ?, low_stock_threshold = ?, in_stock = CASE WHEN ? > 0 THEN 1 ELSE 0 END
       WHERE id = ?`
    ).run(nextQty, nextThreshold, nextQty, body.variantId);

    const delta = nextQty - prevQty;
    if (delta !== 0) {
      db.prepare(
        `INSERT INTO stock_movements (variant_id, product_name, delta, new_qty, reason, actor_name, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(
        body.variantId,
        `${row.product_name} — ${row.color_name}`,
        delta,
        nextQty,
        body.reason || (delta > 0 ? "restock" : "manual_adjust"),
        staff.fullName,
        new Date().toISOString()
      );
    }

    return NextResponse.json({
      ok: true,
      variantId: body.variantId,
      stockQty: nextQty,
      lowStockThreshold: nextThreshold,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to adjust stock" },
      { status: 400 }
    );
  }
}
