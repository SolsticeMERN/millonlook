import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getAllOrders } from "@/lib/orders";

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") === "customers" ? "customers" : "orders";

  const { error } = await requireStaff(type === "customers" ? "customers" : "orders");
  if (error) return error;

  if (type === "customers") {
    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM customers ORDER BY total_spent DESC")
      .all() as Record<string, unknown>[];

    const header = [
      "ID",
      "Full Name",
      "Phone",
      "Email",
      "Address",
      "Zone",
      "Tags",
      "Total Orders",
      "Total Spent (BDT)",
      "Last Order",
    ];
    const lines = [
      header.join(","),
      ...rows.map((c) =>
        [
          c.id,
          c.full_name,
          c.phone,
          c.email,
          c.address,
          c.zone,
          c.tags,
          c.total_orders,
          c.total_spent,
          c.last_order_at,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    return new NextResponse(`\uFEFF${lines.join("\n")}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="millonlook-customers-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  }

  const orders = getAllOrders();
  const header = [
    "Order Number",
    "Date",
    "Customer Name",
    "Phone",
    "Address",
    "Zone",
    "Items",
    "Subtotal (BDT)",
    "Discount (BDT)",
    "Delivery Fee (BDT)",
    "Total (BDT)",
    "COD Payable (BDT)",
    "Payment",
    "Order Status",
    "Steadfast Consignment ID",
    "Steadfast Tracking",
    "Courier Status",
  ];

  const lines = [
    header.join(","),
    ...orders.map((o) =>
      [
        o.orderNumber,
        o.createdAt,
        o.customerName,
        o.customerPhone,
        o.customerAddress,
        o.deliveryZone,
        o.items.map((i) => `${i.productName} (${i.colorName}) x${i.quantity}`).join(" | "),
        o.subtotal,
        o.discountAmount,
        o.deliveryFee,
        o.totalAmount,
        o.codAmount,
        o.paymentMethod.toUpperCase(),
        o.orderStatus,
        o.courierConsignmentId,
        o.courierTrackingCode,
        o.courierStatus,
      ]
        .map(escapeCsvCell)
        .join(",")
    ),
  ];

  return new NextResponse(`\uFEFF${lines.join("\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="millonlook-orders-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
