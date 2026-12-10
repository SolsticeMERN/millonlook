import { NextRequest, NextResponse } from "next/server";
import { DeliveryZoneId } from "@/data/catalog";
import { createCustomerOrder } from "@/lib/orders";
import {
  checkRateLimit,
  getClientIp,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const ip = getClientIp(req);
  const limit = checkRateLimit(`order_create:${ip}`, 6, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many order attempts from your connection. Please wait ${limit.retryAfterSec}s.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  try {
    const body = (await req.json()) as {
      fullName?: string;
      phone?: string;
      address?: string;
      zone?: DeliveryZoneId;
      paymentMethod?: "cod" | "bkash";
      bkashTrx?: string;
      promoCode?: string;
      customerNote?: string;
      items?: {
        productSlug: string;
        variantId: string;
        quantity: number;
      }[];
    };

    if (!body.fullName?.trim()) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    const digits = (body.phone || "").replace(/\D/g, "");
    if (digits.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid Bangladesh mobile number." },
        { status: 400 }
      );
    }

    if (!body.address?.trim() || body.address.trim().length < 6) {
      return NextResponse.json(
        { error: "Please enter your full delivery address." },
        { status: 400 }
      );
    }

    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    const validZones: DeliveryZoneId[] = [
      "inside_dhaka",
      "sub_dhaka",
      "outside_dhaka",
    ];
    const zone = validZones.includes(body.zone as DeliveryZoneId)
      ? (body.zone as DeliveryZoneId)
      : "inside_dhaka";

    const order = createCustomerOrder({
      fullName: body.fullName,
      phone: body.phone || "",
      address: body.address,
      zone,
      paymentMethod: body.paymentMethod === "bkash" ? "bkash" : "cod",
      bkashTrx: body.bkashTrx,
      promoCode: body.promoCode,
      customerNote: body.customerNote,
      items: body.items,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Failed to submit order.";
    const status = msg.includes("Insufficient stock") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
