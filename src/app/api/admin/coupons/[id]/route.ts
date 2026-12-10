import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireStaff("coupons", req);
  if (error) return error;

  const { id } = await context.params;
  const couponId = Number(id);
  if (!couponId) {
    return NextResponse.json({ error: "Invalid coupon ID." }, { status: 400 });
  }

  const body = (await req.json()) as { isActive?: boolean };
  const db = getDb();
  db.prepare("UPDATE coupons SET is_active = ? WHERE id = ?").run(
    body.isActive ? 1 : 0,
    couponId
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireStaff("coupons", req);
  if (error) return error;

  const { id } = await context.params;
  const couponId = Number(id);
  if (!couponId) {
    return NextResponse.json({ error: "Invalid coupon ID." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM coupons WHERE id = ?").run(couponId);
  return NextResponse.json({ ok: true });
}
