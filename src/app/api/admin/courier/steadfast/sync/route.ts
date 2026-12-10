import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getOrderById } from "@/lib/orders";
import { fetchSteadfastStatus } from "@/lib/steadfast";

export async function POST(req: NextRequest) {
  const { error } = await requireStaff("courier", req);
  if (error) return error;

  try {
    const body = (await req.json()) as { orderId?: number };
    if (!body.orderId) {
      return NextResponse.json(
        { error: "orderId is required." },
        { status: 400 }
      );
    }

    const order = getOrderById(Number(body.orderId));
    if (!order || !order.courierConsignmentId) {
      return NextResponse.json(
        { error: "Order has not been transferred to Steadfast yet." },
        { status: 400 }
      );
    }

    const statusRes = await fetchSteadfastStatus(order.courierConsignmentId);
    const db = getDb();
    const now = new Date().toISOString();

    let nextOrderStatus = order.orderStatus;
    if (statusRes.deliveryStatus === "delivered") {
      nextOrderStatus = "delivered";
    } else if (statusRes.deliveryStatus === "cancelled") {
      nextOrderStatus = "returned";
    }

    db.prepare(
      `UPDATE orders
       SET courier_status = ?, order_status = ?, updated_at = ?
       WHERE id = ?`
    ).run(statusRes.deliveryStatus, nextOrderStatus, now, order.id);

    return NextResponse.json({
      mode: statusRes.mode,
      deliveryStatus: statusRes.deliveryStatus,
      order: getOrderById(order.id),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to sync Steadfast status.",
      },
      { status: 500 }
    );
  }
}
