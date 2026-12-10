import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const { error } = await requireStaff("coupons");
  if (error) return error;

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM coupons ORDER BY id DESC")
    .all() as Record<string, unknown>[];

  return NextResponse.json({
    coupons: rows.map((c) => ({
      id: Number(c.id),
      code: String(c.code),
      discountType: String(c.discount_type) as "percent" | "fixed",
      discountValue: Number(c.discount_value),
      minOrderAmount: Number(c.min_order_amount ?? 0),
      usageCount: Number(c.usage_count ?? 0),
      maxUses: c.max_uses !== null && c.max_uses !== undefined ? Number(c.max_uses) : null,
      expiresAt: c.expires_at ? String(c.expires_at) : null,
      isActive: Boolean(c.is_active),
      createdAt: String(c.created_at),
    })),
  });
}

export async function POST(req: NextRequest) {
  const { error } = await requireStaff("coupons", req);
  if (error) return error;

  try {
    const body = (await req.json()) as {
      code?: string;
      discountType?: "percent" | "fixed";
      discountValue?: number;
      minOrderAmount?: number;
      maxUses?: number | null;
      expiresAt?: string | null;
    };

    const code = (body.code || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "");
    if (!code || code.length < 3) {
      return NextResponse.json(
        { error: "Coupon code must be at least 3 alphanumeric characters." },
        { status: 400 }
      );
    }

    const discountType = body.discountType === "fixed" ? "fixed" : "percent";
    const discountValue = Math.max(1, Math.round(Number(body.discountValue || 0)));
    if (discountType === "percent" && discountValue > 90) {
      return NextResponse.json(
        { error: "Percentage discount cannot exceed 90%." },
        { status: 400 }
      );
    }

    const db = getDb();
    const exists = db
      .prepare("SELECT id FROM coupons WHERE upper(code) = ?")
      .get(code);
    if (exists) {
      return NextResponse.json(
        { error: `Coupon "${code}" already exists.` },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const res = db
      .prepare(
        `INSERT INTO coupons (
          code, discount_type, discount_value, min_order_amount,
          usage_count, max_uses, expires_at, is_active, created_at
        ) VALUES (?, ?, ?, ?, 0, ?, ?, 1, ?)`
      )
      .run(
        code,
        discountType,
        discountValue,
        Math.max(0, Math.round(Number(body.minOrderAmount || 0))),
        body.maxUses ? Math.max(1, Math.round(Number(body.maxUses))) : null,
        body.expiresAt?.trim() ? body.expiresAt.trim() : null,
        now
      );

    return NextResponse.json(
      { ok: true, id: Number(res.lastInsertRowid) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create coupon" },
      { status: 400 }
    );
  }
}
