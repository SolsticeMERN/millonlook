import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getAllProducts, getDb } from "@/lib/db";
import { getAllOrders } from "@/lib/orders";

export async function GET() {
  const { error } = await requireStaff("overview");
  if (error) return error;

  const db = getDb();
  const orders = getAllOrders();
  const products = getAllProducts(true);

  const customerCountRow = db
    .prepare("SELECT COUNT(*) as cnt FROM customers")
    .get() as { cnt: number };

  const activeStaffRow = db
    .prepare("SELECT COUNT(*) as cnt FROM staff WHERE is_active = 1")
    .get() as { cnt: number };

  const movements = db
    .prepare("SELECT * FROM stock_movements ORDER BY id DESC LIMIT 12")
    .all() as Record<string, unknown>[];

  const expenseSumRow = db
    .prepare("SELECT COALESCE(SUM(amount), 0) as total_exp FROM expenses")
    .get() as { total_exp: number };

  const costBySlug = new Map(products.map((p) => [p.slug, p.costPrice]));

  const nonCancelledOrders = orders.filter(
    (o) => o.orderStatus !== "cancelled" && o.orderStatus !== "returned"
  );
  const totalRevenue = nonCancelledOrders.reduce(
    (sum, o) => sum + o.totalAmount,
    0
  );
  const totalProductSales = nonCancelledOrders.reduce(
    (sum, o) => sum + Math.max(0, o.subtotal - o.discountAmount),
    0
  );
  const totalCogs = nonCancelledOrders.reduce(
    (sum, o) =>
      sum +
      o.items.reduce(
        (isum, item) =>
          isum + (costBySlug.get(item.productSlug) ?? 2200) * item.quantity,
        0
      ),
    0
  );
  const totalExpenses = Number(expenseSumRow.total_exp || 0);
  const netProfit = totalProductSales - totalCogs - totalExpenses;

  const pendingOrdersCount = orders.filter(
    (o) => o.orderStatus === "pending"
  ).length;
  const readyForCourierCount = orders.filter(
    (o) =>
      (o.orderStatus === "confirmed" || o.orderStatus === "packed") &&
      !o.courierConsignmentId
  ).length;
  const inTransitCount = orders.filter(
    (o) => o.orderStatus === "shipped"
  ).length;
  const deliveredCount = orders.filter(
    (o) => o.orderStatus === "delivered"
  ).length;
  const highRiskCount = orders.filter(
    (o) => o.riskLevel === "high" || o.riskLevel === "review"
  ).length;

  const lowStockVariants = products.flatMap((p) =>
    p.variants
      .filter((v) => v.stockQty <= v.lowStockThreshold)
      .map((v) => ({
        productId: p.id,
        productName: p.name,
        variantId: v.id,
        colorName: v.colorName,
        sku: v.sku,
        stockQty: v.stockQty,
        lowStockThreshold: v.lowStockThreshold,
        image: v.image,
      }))
  );

  const totalStockUnits = products.reduce(
    (sum, p) => sum + p.variants.reduce((vs, v) => vs + v.stockQty, 0),
    0
  );

  return NextResponse.json({
    metrics: {
      totalRevenue,
      totalProductSales,
      totalCogs,
      totalExpenses,
      netProfit,
      totalOrders: orders.length,
      pendingOrdersCount,
      readyForCourierCount,
      inTransitCount,
      deliveredCount,
      highRiskCount,
      totalProducts: products.length,
      totalStockUnits,
      lowStockCount: lowStockVariants.length,
      totalCustomers: customerCountRow.cnt,
      activeStaffCount: activeStaffRow.cnt,
    },
    lowStockVariants,
    recentOrders: orders.slice(0, 6),
    recentMovements: movements,
  });
}
