import { DELIVERY_ZONES, DeliveryZoneId } from "@/data/catalog";
import { evaluateCoupon, getDb, getSiteSettings, OrderStatus } from "@/lib/db";
import { normalizeBdPhone } from "@/lib/steadfast";

export interface CreateOrderInput {
  fullName: string;
  phone: string;
  address: string;
  zone: DeliveryZoneId;
  paymentMethod: "cod" | "bkash";
  bkashTrx?: string;
  promoCode?: string;
  customerNote?: string;
  items: {
    productSlug: string;
    variantId: string;
    quantity: number;
  }[];
}

export interface OrderItemRecord {
  id: number;
  orderId: number;
  productSlug: string;
  variantId: string;
  productName: string;
  editionLabel: string;
  colorName: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  customerId: number | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryZone: DeliveryZoneId;
  deliveryFee: number;
  subtotal: number;
  discountAmount: number;
  promoCode: string;
  totalAmount: number;
  codAmount: number;
  paymentMethod: "cod" | "bkash";
  bkashTrx: string;
  orderStatus: OrderStatus;
  courierProvider: string;
  courierConsignmentId: string;
  courierTrackingCode: string;
  courierStatus: string;
  courierSentAt: string | null;
  assignedStaffId: number | null;
  assignedStaffName?: string | null;
  internalNote: string;
  customerNote: string;
  riskLevel: "low" | "review" | "high";
  riskReasons: string[];
  createdAt: string;
  updatedAt: string;
  items: OrderItemRecord[];
}

export function createCustomerOrder(input: CreateOrderInput): OrderRecord {
  const db = getDb();
  const settings = getSiteSettings();
  const now = new Date().toISOString();

  if (!input.items || input.items.length === 0) {
    throw new Error("Order must contain at least one bag.");
  }

  const zoneFeeMap: Record<DeliveryZoneId, number> = {
    inside_dhaka: Number(settings.fee_inside_dhaka || DELIVERY_ZONES.inside_dhaka.fee),
    sub_dhaka: Number(settings.fee_sub_dhaka || DELIVERY_ZONES.sub_dhaka.fee),
    outside_dhaka: Number(settings.fee_outside_dhaka || DELIVERY_ZONES.outside_dhaka.fee),
  };

  const deliveryFee = zoneFeeMap[input.zone] ?? 60;
  const normalizedPhone = normalizeBdPhone(input.phone) || input.phone.trim();

  // Look up variants & verify prices/stock from authoritative SQLite database
  const resolvedItems: {
    productSlug: string;
    variantId: string;
    productName: string;
    editionLabel: string;
    colorName: string;
    unitPrice: number;
    quantity: number;
    image: string;
    currentStock: number;
  }[] = [];

  for (const item of input.items) {
    const qty = Math.max(1, Math.min(20, Math.round(item.quantity || 1)));
    const row = db
      .prepare(
        `SELECT v.id as variant_id, v.color_name, v.edition_label, v.image, v.stock_qty, v.in_stock,
                p.slug as product_slug, p.name as product_name, p.price, p.is_active
         FROM product_variants v
         JOIN products p ON p.id = v.product_id
         WHERE v.id = ?`
      )
      .get(item.variantId) as Record<string, unknown> | undefined;

    if (!row || !row.is_active) {
      throw new Error(`Selected item (${item.variantId}) is currently unavailable.`);
    }

    const currentStock = Number(row.stock_qty ?? 0);
    if (!row.in_stock || currentStock < qty) {
      throw new Error(
        `Insufficient stock for ${row.product_name} (${row.color_name}). Available: ${currentStock}`
      );
    }

    resolvedItems.push({
      productSlug: String(row.product_slug),
      variantId: String(row.variant_id),
      productName: String(row.product_name),
      editionLabel: String(row.edition_label),
      colorName: String(row.color_name),
      unitPrice: Number(row.price),
      quantity: qty,
      image: String(row.image),
      currentStock,
    });
  }

  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const promoCheck = input.promoCode?.trim()
    ? evaluateCoupon(input.promoCode, subtotal)
    : { valid: false, code: "", discountAmount: 0, couponId: undefined };
  const cleanPromo = promoCheck.valid ? promoCheck.code : "";
  const discountAmount = promoCheck.valid ? promoCheck.discountAmount : 0;
  const totalAmount = Math.max(0, subtotal - discountAmount) + deliveryFee;
  const codAmount = input.paymentMethod === "cod" ? totalAmount : 0;

  // Generate unique order number
  const orderNumber = `ML-${Math.floor(100000 + Math.random() * 899999)}`;

  db.exec("BEGIN IMMEDIATE");
  try {
    // Upsert Customer CRM entry by normalized phone
    const existingCustomer = db
      .prepare("SELECT id, total_orders, total_spent FROM customers WHERE phone = ?")
      .get(normalizedPhone) as { id: number; total_orders: number; total_spent: number } | undefined;

    let customerId: number;
    if (existingCustomer) {
      customerId = existingCustomer.id;
      const newCount = existingCustomer.total_orders + 1;
      const newSpent = existingCustomer.total_spent + totalAmount;
      db.prepare(
        `UPDATE customers
         SET full_name = ?, address = ?, zone = ?, total_orders = ?, total_spent = ?,
             last_order_at = ?, tags = CASE WHEN ? >= 2 AND instr(tags, 'Repeat') = 0 THEN trim(tags || ',Repeat', ',') ELSE tags END
         WHERE id = ?`
      ).run(
        input.fullName.trim(),
        input.address.trim(),
        input.zone,
        newCount,
        newSpent,
        now,
        newCount,
        customerId
      );
    } else {
      const custRes = db
        .prepare(
          `INSERT INTO customers (
            full_name, phone, email, address, zone, notes, tags, total_orders, total_spent, last_order_at, created_at
          ) VALUES (?, ?, '', ?, ?, '', 'New', 1, ?, ?, ?)`
        )
        .run(
          input.fullName.trim(),
          normalizedPhone,
          input.address.trim(),
          input.zone,
          totalAmount,
          now,
          now
        );
      customerId = Number(custRes.lastInsertRowid);
    }

    const orderRes = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_id, customer_name, customer_phone, customer_address,
          delivery_zone, delivery_fee, subtotal, discount_amount, promo_code,
          total_amount, cod_amount, payment_method, bkash_trx, order_status,
          customer_note, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)`
      )
      .run(
        orderNumber,
        customerId,
        input.fullName.trim(),
        normalizedPhone,
        input.address.trim(),
        input.zone,
        deliveryFee,
        subtotal,
        discountAmount,
        cleanPromo,
        totalAmount,
        codAmount,
        input.paymentMethod,
        (input.bkashTrx || "").trim(),
        (input.customerNote || "").trim(),
        now,
        now
      );

    const orderId = Number(orderRes.lastInsertRowid);

    const insertItem = db.prepare(
      `INSERT INTO order_items (
        order_id, product_slug, variant_id, product_name, edition_label,
        color_name, unit_price, quantity, image
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const updateStock = db.prepare(
      `UPDATE product_variants
       SET stock_qty = ?, in_stock = CASE WHEN ? > 0 THEN 1 ELSE 0 END
       WHERE id = ?`
    );
    const insertMovement = db.prepare(
      `INSERT INTO stock_movements (variant_id, product_name, delta, new_qty, reason, actor_name, created_at)
       VALUES (?, ?, ?, ?, 'order_placed', ?, ?)`
    );

    for (const item of resolvedItems) {
      insertItem.run(
        orderId,
        item.productSlug,
        item.variantId,
        item.productName,
        item.editionLabel,
        item.colorName,
        item.unitPrice,
        item.quantity,
        item.image
      );
      const nextStock = Math.max(0, item.currentStock - item.quantity);
      updateStock.run(nextStock, nextStock, item.variantId);
      insertMovement.run(
        item.variantId,
        `${item.productName} — ${item.colorName}`,
        -item.quantity,
        nextStock,
        `Order ${orderNumber}`,
        now
      );
    }

    if (promoCheck.valid && promoCheck.couponId) {
      db.prepare(
        "UPDATE coupons SET usage_count = usage_count + 1 WHERE id = ?"
      ).run(promoCheck.couponId);
    }

    db.exec("COMMIT");

    const created = getOrderById(orderId);
    if (!created) throw new Error("Failed to read created order.");
    return created;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function getAllOrders(filters?: {
  status?: string;
  search?: string;
}): OrderRecord[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (filters?.status && filters.status !== "all") {
    clauses.push("o.order_status = ?");
    params.push(filters.status);
  }
  if (filters?.search && filters.search.trim()) {
    const q = `%${filters.search.trim()}%`;
    clauses.push(
      "(o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ? OR o.courier_tracking_code LIKE ?)"
    );
    params.push(q, q, q, q);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const orderRows = db
    .prepare(
      `SELECT o.*, s.full_name as assigned_staff_name
       FROM orders o
       LEFT JOIN staff s ON s.id = o.assigned_staff_id
       ${whereSql}
       ORDER BY o.id DESC`
    )
    .all(...params) as Record<string, unknown>[];

  return attachOrderItems(orderRows);
}

export function getOrderById(orderId: number): OrderRecord | undefined {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT o.*, s.full_name as assigned_staff_name
       FROM orders o
       LEFT JOIN staff s ON s.id = o.assigned_staff_id
       WHERE o.id = ?`
    )
    .get(orderId) as Record<string, unknown> | undefined;

  if (!row) return undefined;
  return attachOrderItems([row])[0];
}

export function getOrderByNumberAndPhone(
  orderNumber: string,
  phone: string
): OrderRecord | undefined {
  const db = getDb();
  const cleanPhone = normalizeBdPhone(phone) || phone.trim();
  const row = db
    .prepare(
      `SELECT o.*, s.full_name as assigned_staff_name
       FROM orders o
       LEFT JOIN staff s ON s.id = o.assigned_staff_id
       WHERE upper(o.order_number) = upper(?) AND o.customer_phone = ?`
    )
    .get(orderNumber.trim(), cleanPhone) as Record<string, unknown> | undefined;

  if (!row) return undefined;
  return attachOrderItems([row])[0];
}

function attachOrderItems(orderRows: Record<string, unknown>[]): OrderRecord[] {
  if (orderRows.length === 0) return [];
  const db = getDb();
  const ids = orderRows.map((r) => Number(r.id));
  const placeholders = ids.map(() => "?").join(",");
  const itemRows = db
    .prepare(`SELECT * FROM order_items WHERE order_id IN (${placeholders}) ORDER BY id ASC`)
    .all(...ids) as Record<string, unknown>[];

  const itemsByOrder = new Map<number, OrderItemRecord[]>();
  for (const row of itemRows) {
    const oid = Number(row.order_id);
    const list = itemsByOrder.get(oid) || [];
    list.push({
      id: Number(row.id),
      orderId: oid,
      productSlug: String(row.product_slug),
      variantId: String(row.variant_id),
      productName: String(row.product_name),
      editionLabel: String(row.edition_label),
      colorName: String(row.color_name),
      unitPrice: Number(row.unit_price),
      quantity: Number(row.quantity),
      image: String(row.image),
    });
    itemsByOrder.set(oid, list);
  }

  const phoneStatsRows = db
    .prepare(
      `SELECT customer_phone,
              COUNT(*) as total_cnt,
              SUM(CASE WHEN order_status IN ('cancelled', 'returned') THEN 1 ELSE 0 END) as bad_cnt
       FROM orders
       GROUP BY customer_phone`
    )
    .all() as { customer_phone: string; total_cnt: number; bad_cnt: number }[];
  const phoneStatsMap = new Map(
    phoneStatsRows.map((r) => [
      r.customer_phone,
      { total: Number(r.total_cnt), bad: Number(r.bad_cnt || 0) },
    ])
  );

  return orderRows.map((o) => {
    const phone = String(o.customer_phone);
    const addr = String(o.customer_address);
    const cod = Number(o.cod_amount);
    const stats = phoneStatsMap.get(phone) || { total: 1, bad: 0 };
    const riskReasons: string[] = [];

    if (stats.bad >= 2) {
      riskReasons.push(`${stats.bad} prior cancelled/returned orders`);
    } else if (stats.bad === 1) {
      riskReasons.push("1 prior cancelled/returned order");
    }
    if (addr.trim().length < 12) {
      riskReasons.push("Short/incomplete delivery address");
    }
    if (cod >= 12000) {
      riskReasons.push("High COD amount — verify by phone");
    }
    if (stats.total >= 3 && stats.bad > 0) {
      riskReasons.push("Frequent buyer with returns");
    }

    const riskLevel: "low" | "review" | "high" =
      stats.bad >= 2 || (stats.bad >= 1 && addr.trim().length < 12)
        ? "high"
        : riskReasons.length > 0
          ? "review"
          : "low";

    return {
      id: Number(o.id),
      orderNumber: String(o.order_number),
      customerId: o.customer_id ? Number(o.customer_id) : null,
      customerName: String(o.customer_name),
      customerPhone: phone,
      customerAddress: addr,
      deliveryZone: String(o.delivery_zone) as DeliveryZoneId,
      deliveryFee: Number(o.delivery_fee),
      subtotal: Number(o.subtotal),
      discountAmount: Number(o.discount_amount ?? 0),
      promoCode: String(o.promo_code ?? ""),
      totalAmount: Number(o.total_amount),
      codAmount: cod,
      paymentMethod: String(o.payment_method) as "cod" | "bkash",
      bkashTrx: String(o.bkash_trx ?? ""),
      orderStatus: String(o.order_status) as OrderStatus,
      courierProvider: String(o.courier_provider ?? ""),
      courierConsignmentId: String(o.courier_consignment_id ?? ""),
      courierTrackingCode: String(o.courier_tracking_code ?? ""),
      courierStatus: String(o.courier_status ?? ""),
      courierSentAt: o.courier_sent_at ? String(o.courier_sent_at) : null,
      assignedStaffId: o.assigned_staff_id ? Number(o.assigned_staff_id) : null,
      assignedStaffName: o.assigned_staff_name
        ? String(o.assigned_staff_name)
        : null,
      internalNote: String(o.internal_note ?? ""),
      customerNote: String(o.customer_note ?? ""),
      riskLevel,
      riskReasons,
      createdAt: String(o.created_at),
      updatedAt: String(o.updated_at),
      items: itemsByOrder.get(Number(o.id)) || [],
    };
  });
}

export function restoreStockForOrder(orderId: number, actorName: string) {
  const db = getDb();
  const now = new Date().toISOString();
  const order = getOrderById(orderId);
  if (!order) return;

  for (const item of order.items) {
    const v = db
      .prepare("SELECT stock_qty FROM product_variants WHERE id = ?")
      .get(item.variantId) as { stock_qty: number } | undefined;
    if (!v) continue;
    const nextQty = v.stock_qty + item.quantity;
    db.prepare(
      "UPDATE product_variants SET stock_qty = ?, in_stock = 1 WHERE id = ?"
    ).run(nextQty, item.variantId);
    db.prepare(
      `INSERT INTO stock_movements (variant_id, product_name, delta, new_qty, reason, actor_name, created_at)
       VALUES (?, ?, ?, ?, 'order_cancelled', ?, ?)`
    ).run(
      item.variantId,
      `${item.productName} — ${item.colorName}`,
      item.quantity,
      nextQty,
      actorName,
      now
    );
  }
}
