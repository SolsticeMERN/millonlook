import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { error } = await requireStaff("customers");
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const search = (searchParams.get("search") || "").trim();

  const db = getDb();
  let rows: Record<string, unknown>[];
  if (search) {
    const q = `%${search}%`;
    rows = db
      .prepare(
        `SELECT * FROM customers
         WHERE full_name LIKE ? OR phone LIKE ? OR address LIKE ? OR tags LIKE ?
         ORDER BY total_spent DESC, id DESC`
      )
      .all(q, q, q, q) as Record<string, unknown>[];
  } else {
    rows = db
      .prepare("SELECT * FROM customers ORDER BY total_spent DESC, id DESC")
      .all() as Record<string, unknown>[];
  }

  return NextResponse.json({
    customers: rows.map((c) => ({
      id: Number(c.id),
      fullName: String(c.full_name),
      phone: String(c.phone),
      email: String(c.email ?? ""),
      address: String(c.address),
      zone: String(c.zone),
      notes: String(c.notes ?? ""),
      tags: String(c.tags ?? ""),
      totalOrders: Number(c.total_orders ?? 0),
      totalSpent: Number(c.total_spent ?? 0),
      lastOrderAt: c.last_order_at ? String(c.last_order_at) : null,
      createdAt: String(c.created_at),
    })),
  });
}
