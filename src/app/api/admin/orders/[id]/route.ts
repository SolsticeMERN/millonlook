import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb, OrderStatus } from "@/lib/db";
import { getOrderById, restoreStockForOrder } from "@/lib/orders";

const ALLOWED_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { staff, error } = await requireStaff("orders", req);
  if (error) return error;

  const { id } = await context.params;
  const orderId = Number(id);
  if (!orderId) {
    return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
  }

  try {
    const body = (await req.json()) as {
      orderStatus?: OrderStatus;
      assignedStaffId?: number | null;
      internalNote?: string;
      codAmount?: number;
      customerAddress?: string;
    };

    const existing = getOrderById(orderId);
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const db = getDb();
    const now = new Date().toISOString();
    const nextStatus =
      body.orderStatus && ALLOWED_STATUSES.includes(body.orderStatus)
        ? body.orderStatus
        : existing.orderStatus;

    const wasCancelled =
      existing.orderStatus === "cancelled" || existing.orderStatus === "returned";
    const willBeCancelled =
      nextStatus === "cancelled" || nextStatus === "returned";

    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(
        `UPDATE orders
         SET order_status = ?, assigned_staff_id = ?, internal_note = ?,
             cod_amount = ?, customer_address = ?, updated_at = ?
         WHERE id = ?`
      ).run(
        nextStatus,
        body.assignedStaffId !== undefined
          ? body.assignedStaffId
          : existing.assignedStaffId,
        body.internalNote !== undefined ? body.internalNote : existing.internalNote,
        body.codAmount !== undefined
          ? Math.max(0, Math.round(body.codAmount))
          : existing.codAmount,
        body.customerAddress?.trim() || existing.customerAddress,
        now,
        orderId
      );

      if (!wasCancelled && willBeCancelled) {
        restoreStockForOrder(orderId, `${staff.fullName} (${nextStatus})`);
      }

      db.exec("COMMIT");
      return NextResponse.json({ order: getOrderById(orderId) });
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order" },
      { status: 400 }
    );
  }
}
