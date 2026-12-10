import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireStaff("customers", req);
  if (error) return error;

  const { id } = await context.params;
  const customerId = Number(id);
  if (!customerId) {
    return NextResponse.json({ error: "Invalid customer ID." }, { status: 400 });
  }

  try {
    const body = (await req.json()) as {
      notes?: string;
      tags?: string;
      email?: string;
      address?: string;
    };
    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM customers WHERE id = ?")
      .get(customerId) as Record<string, unknown> | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }

    db.prepare(
      `UPDATE customers
       SET notes = ?, tags = ?, email = ?, address = ?
       WHERE id = ?`
    ).run(
      body.notes !== undefined ? body.notes : String(existing.notes ?? ""),
      body.tags !== undefined ? body.tags : String(existing.tags ?? ""),
      body.email !== undefined ? body.email : String(existing.email ?? ""),
      body.address?.trim() || String(existing.address),
      customerId
    );

    const updated = db
      .prepare("SELECT * FROM customers WHERE id = ?")
      .get(customerId) as Record<string, unknown>;

    return NextResponse.json({
      customer: {
        id: Number(updated.id),
        fullName: String(updated.full_name),
        phone: String(updated.phone),
        email: String(updated.email ?? ""),
        address: String(updated.address),
        zone: String(updated.zone),
        notes: String(updated.notes ?? ""),
        tags: String(updated.tags ?? ""),
        totalOrders: Number(updated.total_orders ?? 0),
        totalSpent: Number(updated.total_spent ?? 0),
        lastOrderAt: updated.last_order_at ? String(updated.last_order_at) : null,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update customer" },
      { status: 400 }
    );
  }
}
