import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getOrderById } from "@/lib/orders";
import {
  createSteadfastBulkParcels,
  createSteadfastParcel,
} from "@/lib/steadfast";

export async function POST(req: NextRequest) {
  const { staff, error } = await requireStaff("courier", req);
  if (error) return error;

  try {
    const body = (await req.json()) as {
      orderId?: number;
      orderIds?: number[];
      noteOverride?: string;
    };

    const targetIds = body.orderIds?.length
      ? body.orderIds
      : body.orderId
        ? [body.orderId]
        : [];

    if (targetIds.length === 0) {
      return NextResponse.json(
        { error: "Select at least one order to transfer to Steadfast." },
        { status: 400 }
      );
    }

    const ordersToSend = targetIds
      .map((id) => getOrderById(Number(id)))
      .filter((o): o is NonNullable<typeof o> => Boolean(o))
      .filter((o) => !o.courierConsignmentId && o.orderStatus !== "cancelled");

    if (ordersToSend.length === 0) {
      return NextResponse.json(
        {
          error:
            "Selected orders are either cancelled or already transferred to Steadfast.",
        },
        { status: 400 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();

    if (ordersToSend.length === 1) {
      const order = ordersToSend[0];
      const itemSummary = order.items
        .map((i) => `${i.productName} (${i.colorName}) x${i.quantity}`)
        .join(", ");
      const parcelNote =
        body.noteOverride?.trim() ||
        [order.customerNote, itemSummary].filter(Boolean).join(" | ").slice(0, 220);

      const res = await createSteadfastParcel({
        invoice: order.orderNumber,
        recipient_name: order.customerName,
        recipient_phone: order.customerPhone,
        recipient_address: order.customerAddress,
        cod_amount: order.codAmount,
        note: parcelNote,
      });

      db.prepare(
        `UPDATE orders
         SET courier_provider = 'steadfast',
             courier_consignment_id = ?,
             courier_tracking_code = ?,
             courier_status = ?,
             courier_sent_at = ?,
             courier_raw_json = ?,
             order_status = 'shipped',
             assigned_staff_id = COALESCE(assigned_staff_id, ?),
             updated_at = ?
         WHERE id = ?`
      ).run(
        res.consignmentId,
        res.trackingCode,
        res.courierStatus,
        now,
        JSON.stringify(res.raw || {}),
        staff.id,
        now,
        order.id
      );

      return NextResponse.json({
        mode: res.mode,
        transferredCount: 1,
        message: res.message,
        orders: [getOrderById(order.id)],
      });
    }

    // Bulk transfer
    const bulkRes = await createSteadfastBulkParcels(
      ordersToSend.map((order) => ({
        invoice: order.orderNumber,
        recipient_name: order.customerName,
        recipient_phone: order.customerPhone,
        recipient_address: order.customerAddress,
        cod_amount: order.codAmount,
        note: order.items
          .map((i) => `${i.productName} (${i.colorName}) x${i.quantity}`)
          .join(", ")
          .slice(0, 220),
      }))
    );

    let successCount = 0;
    const updatedOrders = [];

    for (const r of bulkRes.results) {
      const match = ordersToSend.find((o) => o.orderNumber === r.invoice);
      if (!match || !r.success) continue;
      successCount += 1;
      db.prepare(
        `UPDATE orders
         SET courier_provider = 'steadfast',
             courier_consignment_id = ?,
             courier_tracking_code = ?,
             courier_status = ?,
             courier_sent_at = ?,
             order_status = 'shipped',
             assigned_staff_id = COALESCE(assigned_staff_id, ?),
             updated_at = ?
         WHERE id = ?`
      ).run(
        r.consignmentId,
        r.trackingCode,
        r.courierStatus,
        now,
        staff.id,
        now,
        match.id
      );
      updatedOrders.push(getOrderById(match.id));
    }

    return NextResponse.json({
      mode: bulkRes.mode,
      transferredCount: successCount,
      message: `${successCount} of ${ordersToSend.length} parcels transferred to Steadfast (${bulkRes.mode}).`,
      orders: updatedOrders,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to transfer parcel to Steadfast.",
      },
      { status: 500 }
    );
  }
}
