import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumberAndPhone } from "@/lib/orders";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`order_track:${ip}`, 15, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many tracking requests. Please wait a few minutes." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get("orderNumber") || "";
  const phone = searchParams.get("phone") || "";

  if (!orderNumber.trim() || !phone.trim()) {
    return NextResponse.json(
      { error: "Please enter both your Order Number and Mobile Number." },
      { status: 400 }
    );
  }

  const order = getOrderByNumberAndPhone(orderNumber, phone);
  if (!order) {
    return NextResponse.json(
      { error: "No matching order found. Please verify your Order ID and Phone." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      deliveryZone: order.deliveryZone,
      orderStatus: order.orderStatus,
      courierProvider: order.courierProvider,
      courierConsignmentId: order.courierConsignmentId,
      courierTrackingCode: order.courierTrackingCode,
      courierStatus: order.courierStatus,
      totalAmount: order.totalAmount,
      codAmount: order.codAmount,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      items: order.items,
    },
  });
}
