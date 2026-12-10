import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getAllOrders } from "@/lib/orders";

export async function GET(req: NextRequest) {
  const { error } = await requireStaff("orders");
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "all";
  const search = searchParams.get("search") || "";

  const orders = getAllOrders({ status, search });
  return NextResponse.json({ orders });
}
