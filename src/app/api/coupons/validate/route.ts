import { NextRequest, NextResponse } from "next/server";
import { evaluateCoupon } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/security";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`coupon_check:${ip}`, 25, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many promo checks. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { code?: string; subtotal?: number };
    const result = evaluateCoupon(
      body.code || "",
      Math.max(0, Number(body.subtotal || 0))
    );
    return NextResponse.json(result, { status: result.valid ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { valid: false, discountAmount: 0, message: "Invalid promo request." },
      { status: 400 }
    );
  }
}
