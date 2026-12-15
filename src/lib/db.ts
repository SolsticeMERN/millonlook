import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { BagCategory, BagProduct, BagVariant, PRODUCTS } from "@/data/catalog";
import { hashPassword } from "@/lib/crypto";

export type StaffRole = "owner" | "manager" | "order_courier" | "inventory";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export interface CatalogVariant extends BagVariant {
  sku: string;
  stockQty: number;
  lowStockThreshold: number;
}

export interface CatalogProduct extends Omit<BagProduct, "variants"> {
  id: number;
  brandLine: string;
  qualityGrade: string;
  costPrice: number;
  isActive: boolean;
  sortOrder: number;
  variants: CatalogVariant[];
}

export interface CouponRecord {
  id: number;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  usageCount: number;
  maxUses: number | null;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface ExpenseRecord {
  id: number;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
  note: string;
  createdBy: string;
  createdAt: string;
}

export interface SiteSettingsMap {
  announcement_text: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image: string;
  fee_inside_dhaka: string;
  fee_sub_dhaka: string;
  fee_outside_dhaka: string;
  bkash_merchant_number: string;
  contact_phone: string;
  whatsapp_number: string;
  contact_email: string;
  store_address: string;
  facebook_url: string;
  instagram_url: string;
  meta_pixel_id: string;
  ga_measurement_id: string;
  steadfast_api_key: string;
  steadfast_secret_key: string;
  steadfast_base_url: string;
  steadfast_sandbox_mode: string;
  [key: string]: string;
}

const DEFAULT_SETTINGS: SiteSettingsMap = {
  announcement_text:
    "Cash on Delivery across Bangladesh — Inside Dhaka 60 ৳ • Sub Dhaka 70 ৳ • Outside Dhaka 120 ৳",
  hero_eyebrow: "Millonlook Atelier — Capsule 2026",
  hero_title: "The Atelier in Motion",
  hero_subtitle:
    "Sculpted full-grain calfskin silhouettes crafted for effortless everyday elegance — Fashion • Style • You.",
  hero_image: "/images/hero-editorial.jpg",
  fee_inside_dhaka: "60",
  fee_sub_dhaka: "70",
  fee_outside_dhaka: "120",
  bkash_merchant_number: "01700-000000",
  contact_phone: "+880 1700-000000",
  whatsapp_number: "8801700000000",
  contact_email: "concierge@millonlook.com",
  store_address: "Banani, Road 11, Dhaka 1213, Bangladesh",
  facebook_url: "",
  instagram_url: "",
  meta_pixel_id: "",
  ga_measurement_id: "",
  steadfast_api_key: "",
  steadfast_secret_key: "",
  steadfast_base_url: "https://portal.packzy.com/api/v1",
  steadfast_sandbox_mode: "1",
};

const DATA_DIR =
  process.env.DATABASE_DIR ||
  (process.env.VERCEL
    ? path.join("/tmp", "millonlook-data")
    : path.join(process.cwd(), "data"));
const DB_PATH = path.join(DATA_DIR, "millonlook.db");

declare global {
  var __millonlookDb: DatabaseSync | undefined;
  var __millonlookDbInitialized: boolean | undefined;
}

export function getDb(): DatabaseSync {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!globalThis.__millonlookDb) {
    const db = new DatabaseSync(DB_PATH);
    db.exec("PRAGMA busy_timeout = 5000;");
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    globalThis.__millonlookDb = db;
  }

  if (!globalThis.__millonlookDbInitialized) {
    initializeSchemaAndSeed(globalThis.__millonlookDb);
    globalThis.__millonlookDbInitialized = true;
  }

  return globalThis.__millonlookDb;
}

function initializeSchemaAndSeed(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      silhouette TEXT NOT NULL,
      brand_line TEXT NOT NULL DEFAULT 'Millonlook Atelier',
      quality_grade TEXT NOT NULL DEFAULT 'First Master Copy',
      category TEXT NOT NULL,
      category_label TEXT NOT NULL,
      price INTEGER NOT NULL,
      badge TEXT,
      short_tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      details_json TEXT NOT NULL,
      dimensions_json TEXT NOT NULL,
      care TEXT NOT NULL,
      editorial_images_json TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id TEXT PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      sku TEXT NOT NULL,
      color_name TEXT NOT NULL,
      edition_label TEXT NOT NULL,
      color_hex TEXT NOT NULL,
      leather_finish TEXT NOT NULL,
      image TEXT NOT NULL,
      gallery_images_json TEXT NOT NULL,
      stock_qty INTEGER NOT NULL DEFAULT 15,
      low_stock_threshold INTEGER NOT NULL DEFAULT 3,
      in_stock INTEGER NOT NULL DEFAULT 1,
      shipping_note TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS staff (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      role TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      staff_id INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      email TEXT DEFAULT '',
      address TEXT NOT NULL,
      zone TEXT NOT NULL DEFAULT 'inside_dhaka',
      notes TEXT DEFAULT '',
      tags TEXT DEFAULT '',
      total_orders INTEGER NOT NULL DEFAULT 0,
      total_spent INTEGER NOT NULL DEFAULT 0,
      last_order_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_address TEXT NOT NULL,
      delivery_zone TEXT NOT NULL,
      delivery_fee INTEGER NOT NULL,
      subtotal INTEGER NOT NULL,
      discount_amount INTEGER NOT NULL DEFAULT 0,
      promo_code TEXT DEFAULT '',
      total_amount INTEGER NOT NULL,
      cod_amount INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      bkash_trx TEXT DEFAULT '',
      order_status TEXT NOT NULL DEFAULT 'pending',
      courier_provider TEXT DEFAULT '',
      courier_consignment_id TEXT DEFAULT '',
      courier_tracking_code TEXT DEFAULT '',
      courier_status TEXT DEFAULT '',
      courier_sent_at TEXT,
      courier_raw_json TEXT DEFAULT '',
      assigned_staff_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
      internal_note TEXT DEFAULT '',
      customer_note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_slug TEXT NOT NULL,
      variant_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      edition_label TEXT NOT NULL,
      color_name TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      image TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stock_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      variant_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      delta INTEGER NOT NULL,
      new_qty INTEGER NOT NULL,
      reason TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      bucket_key TEXT PRIMARY KEY,
      hits INTEGER NOT NULL DEFAULT 1,
      reset_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id INTEGER,
      actor_email TEXT NOT NULL,
      action TEXT NOT NULL,
      target TEXT DEFAULT '',
      ip TEXT DEFAULT '',
      detail TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      discount_type TEXT NOT NULL DEFAULT 'percent',
      discount_value INTEGER NOT NULL,
      min_order_amount INTEGER NOT NULL DEFAULT 0,
      usage_count INTEGER NOT NULL DEFAULT 0,
      max_uses INTEGER,
      expires_at TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      amount INTEGER NOT NULL,
      expense_date TEXT NOT NULL,
      note TEXT DEFAULT '',
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Safe schema migration for existing DBs: add cost_price to products if absent
  const prodCols = db.prepare("PRAGMA table_info(products)").all() as {
    name: string;
  }[];
  if (!prodCols.some((c) => c.name === "cost_price")) {
    db.exec(
      "ALTER TABLE products ADD COLUMN cost_price INTEGER NOT NULL DEFAULT 2200"
    );
  }

  // Fixed seed timestamp so cold DB initialization never calls Date() during Next.js prerender
  const now = "2026-12-06T00:00:00.000Z";

  db.exec("BEGIN IMMEDIATE;");
  try {
    // Seed default settings if missing
    const insertSetting = db.prepare(
      "INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)"
    );
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      insertSetting.run(key, value, now);
    }

    // Seed default MILLON10 coupon if coupons table is empty
    const couponCount = db
      .prepare("SELECT COUNT(*) as cnt FROM coupons")
      .get() as { cnt: number };
    if (couponCount.cnt === 0) {
      db.prepare(
        `INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_order_amount, usage_count, max_uses, expires_at, is_active, created_at)
         VALUES ('MILLON10', 'percent', 10, 0, 0, NULL, NULL, 1, ?)`
      ).run(now);
    }

    // Seed products from static catalog if empty
    const productCountRow = db
      .prepare("SELECT COUNT(*) as cnt FROM products")
      .get() as { cnt: number };
    if (productCountRow.cnt === 0) {
      const brandMap: Record<string, { brandLine: string; qualityGrade: string }> = {
        "luna-tote": { brandLine: "LV Inspired / Atelier", qualityGrade: "First Master Copy" },
        "vela-crossbody": { brandLine: "Prada Inspired", qualityGrade: "First Master Copy" },
        "solis-dome": { brandLine: "Chrisbella", qualityGrade: "China Imported" },
        "aurelia-atelier": { brandLine: "Dior Inspired", qualityGrade: "First Master Copy" },
        "noor-mini-tote": { brandLine: "Sufei", qualityGrade: "China Imported" },
        "kora-crimson": { brandLine: "Vogue", qualityGrade: "First Master Copy" },
        "mila-dome-noir": { brandLine: "Classic", qualityGrade: "China Imported" },
        "sola-slim-crossbody": { brandLine: "Chrisbella", qualityGrade: "China Imported" },
      };

      const insertProduct = db.prepare(`
        INSERT OR IGNORE INTO products (
          slug, name, silhouette, brand_line, quality_grade, category, category_label,
          price, badge, short_tagline, description, details_json, dimensions_json,
          care, editorial_images_json, is_active, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
      `);

      const insertVariant = db.prepare(`
        INSERT OR IGNORE INTO product_variants (
          id, product_id, sku, color_name, edition_label, color_hex, leather_finish,
          image, gallery_images_json, stock_qty, low_stock_threshold, in_stock,
          shipping_note, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 3, ?, ?, ?)
      `);

      const insertMovement = db.prepare(`
        INSERT INTO stock_movements (variant_id, product_name, delta, new_qty, reason, actor_name, created_at)
        VALUES (?, ?, ?, ?, 'initial_seed', 'System Seed', ?)
      `);

      PRODUCTS.forEach((p, idx) => {
        const meta = brandMap[p.slug] || {
          brandLine: "Millonlook Atelier",
          qualityGrade: "First Master Copy",
        };
        const res = insertProduct.run(
          p.slug,
          p.name,
          p.silhouette,
          meta.brandLine,
          meta.qualityGrade,
          p.category,
          p.categoryLabel,
          p.price,
          p.badge ?? null,
          p.shortTagline,
          p.description,
          JSON.stringify(p.details),
          JSON.stringify(p.dimensions),
          p.care,
          JSON.stringify(p.editorialImages),
          idx,
          now,
          now
        );
        const productId = Number(res.lastInsertRowid);
        if (productId > 0) {
          p.variants.forEach((v, vIdx) => {
            const stockQty = 14 - ((idx + vIdx) % 5) * 2;
            const sku = `ML-${p.name.slice(0, 3).toUpperCase()}-${v.colorName
              .replace(/[^A-Za-z]/g, "")
              .slice(0, 3)
              .toUpperCase()}${vIdx + 1}`;
            insertVariant.run(
              v.id,
              productId,
              sku,
              v.colorName,
              v.editionLabel,
              v.colorHex,
              v.leatherFinish,
              v.image,
              JSON.stringify(v.galleryImages),
              stockQty,
              v.inStock ? 1 : 0,
              v.shippingNote,
              vIdx
            );
            insertMovement.run(v.id, `${p.name} — ${v.colorName}`, stockQty, stockQty, now);
          });
        }
      });
    }

    // Bootstrap single initial Owner account only when staff table is empty
    const staffCountRow = db
      .prepare("SELECT COUNT(*) as cnt FROM staff")
      .get() as { cnt: number };
    if (staffCountRow.cnt === 0) {
      const bootstrapPassword =
        process.env.INITIAL_OWNER_PASSWORD?.trim() || "Millonlook@2026";
      db.prepare(`
        INSERT OR IGNORE INTO staff (full_name, email, phone, role, password_hash, is_active, created_at)
        VALUES (?, ?, ?, ?, ?, 1, ?)
      `).run(
        "Shakil Sarker (Owner)",
        "owner@millonlook.com",
        "01711000001",
        "owner",
        hashPassword(bootstrapPassword),
        now
      );
    }

    const ownerRow = db
      .prepare("SELECT id FROM staff ORDER BY id ASC LIMIT 1")
      .get() as { id: number } | undefined;
    const defaultStaffId = ownerRow ? Number(ownerRow.id) : null;

    // Seed sample Bangladesh orders & customers only if orders table is empty (idempotent on customer phone)
    const orderCountRow = db
      .prepare("SELECT COUNT(*) as cnt FROM orders")
      .get() as { cnt: number };
    if (orderCountRow.cnt === 0) {
      const insertCustomer = db.prepare(`
        INSERT OR IGNORE INTO customers (full_name, phone, email, address, zone, notes, tags, total_orders, total_spent, last_order_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const selectCustomerByPhone = db.prepare(
        "SELECT id FROM customers WHERE phone = ?"
      );

      const ensureCustomer = (
        fullName: string,
        phone: string,
        email: string,
        address: string,
        zone: string,
        notes: string,
        tags: string,
        totalOrders: number,
        totalSpent: number
      ): number => {
        insertCustomer.run(
          fullName,
          phone,
          email,
          address,
          zone,
          notes,
          tags,
          totalOrders,
          totalSpent,
          now,
          now
        );
        const row = selectCustomerByPhone.get(phone) as { id: number };
        return Number(row.id);
      };

      const c1 = ensureCustomer(
        "Farhana Rahman",
        "01712345678",
        "farhana.r@example.com",
        "House 24, Road 11, Banani, Dhaka 1213",
        "inside_dhaka",
        "Prefers afternoon delivery call",
        "VIP,Repeat",
        2,
        11060
      );

      const c2 = ensureCustomer(
        "Maliha Chowdhury",
        "01819876543",
        "",
        "Flat 4B, Nasirabad Housing Society, Chattogram",
        "outside_dhaka",
        "Check color accuracy before dispatch",
        "COD Verified",
        1,
        5520
      );

      const c3 = ensureCustomer(
        "Tasnim Akter",
        "01922334455",
        "",
        "College Gate, Tongi, Gazipur",
        "sub_dhaka",
        "",
        "New",
        1,
        4970
      );

      const insertOrder = db.prepare(`
        INSERT OR IGNORE INTO orders (
          order_number, customer_id, customer_name, customer_phone, customer_address,
          delivery_zone, delivery_fee, subtotal, discount_amount, promo_code,
          total_amount, cod_amount, payment_method, bkash_trx, order_status,
          courier_provider, courier_consignment_id, courier_tracking_code, courier_status,
          courier_sent_at, assigned_staff_id, internal_note, customer_note, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const insertOrderItem = db.prepare(`
        INSERT INTO order_items (
          order_id, product_slug, variant_id, product_name, edition_label,
          color_name, unit_price, quantity, image
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const o1Res = insertOrder.run(
        "ML-104821",
        c1,
        "Farhana Rahman",
        "01712345678",
        "House 24, Road 11, Banani, Dhaka 1213",
        "inside_dhaka",
        60,
        5800,
        0,
        "",
        5860,
        5860,
        "cod",
        "",
        "confirmed",
        "",
        "",
        "",
        "",
        null,
        defaultStaffId,
        "Ready for 1-click Steadfast parcel push",
        "Please call 15 mins before arriving",
        now,
        now
      );
      if (Number(o1Res.changes) > 0) {
        insertOrderItem.run(
          Number(o1Res.lastInsertRowid),
          "luna-tote",
          "luna-camel",
          "LUNA",
          "EDITION TEXTURED CAMEL",
          "Camel",
          5800,
          1,
          "/images/bag-luna-camel.jpg"
        );
      }

      const o2Res = insertOrder.run(
        "ML-104822",
        c2,
        "Maliha Chowdhury",
        "01819876543",
        "Flat 4B, Nasirabad Housing Society, Chattogram",
        "outside_dhaka",
        120,
        5400,
        0,
        "",
        5520,
        5520,
        "cod",
        "",
        "pending",
        "",
        "",
        "",
        "",
        null,
        null,
        "New web COD order",
        "",
        now,
        now
      );
      if (Number(o2Res.changes) > 0) {
        insertOrderItem.run(
          Number(o2Res.lastInsertRowid),
          "solis-dome",
          "solis-taupe",
          "SOLIS",
          "EDITION TEXTURED STONE TAUPE",
          "Stone Taupe",
          5400,
          1,
          "/images/bag-solis-taupe.jpg"
        );
      }

      const o3Res = insertOrder.run(
        "ML-104819",
        c3,
        "Tasnim Akter",
        "01922334455",
        "College Gate, Tongi, Gazipur",
        "sub_dhaka",
        70,
        4900,
        0,
        "",
        4970,
        0,
        "bkash",
        "BLX92841KD",
        "shipped",
        "steadfast",
        "98421055",
        "SF-ML104819",
        "in_review",
        now,
        defaultStaffId,
        "Full payment verified via bKash",
        "",
        now,
        now
      );
      if (Number(o3Res.changes) > 0) {
        insertOrderItem.run(
          Number(o3Res.lastInsertRowid),
          "noor-mini-tote",
          "noor-obsidian",
          "NOOR",
          "EDITION TEXTURED OBSIDIAN",
          "Obsidian",
          4900,
          1,
          "/images/bag-luna-obsidian.jpg"
        );
      }
    }

    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}

export function getSiteSettings(): SiteSettingsMap {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM site_settings").all() as {
    key: string;
    value: string;
  }[];
  const map: SiteSettingsMap = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

export function getAllProducts(includeInactive = false): CatalogProduct[] {
  const db = getDb();
  const sql = includeInactive
    ? "SELECT * FROM products ORDER BY sort_order ASC, id DESC"
    : "SELECT * FROM products WHERE is_active = 1 ORDER BY sort_order ASC, id DESC";
  const productRows = db.prepare(sql).all() as Record<string, unknown>[];

  const variantRows = db
    .prepare("SELECT * FROM product_variants ORDER BY sort_order ASC, id ASC")
    .all() as Record<string, unknown>[];

  const variantsByProduct = new Map<number, CatalogVariant[]>();
  for (const v of variantRows) {
    const pid = Number(v.product_id);
    const list = variantsByProduct.get(pid) || [];
    const stockQty = Number(v.stock_qty ?? 0);
    list.push({
      id: String(v.id),
      sku: String(v.sku || ""),
      colorName: String(v.color_name),
      editionLabel: String(v.edition_label),
      colorHex: String(v.color_hex),
      leatherFinish: String(v.leather_finish) as CatalogVariant["leatherFinish"],
      image: String(v.image),
      galleryImages: safeParseArray<string>(String(v.gallery_images_json)),
      stockQty,
      lowStockThreshold: Number(v.low_stock_threshold ?? 3),
      inStock: Boolean(v.in_stock) && stockQty > 0,
      shippingNote: String(v.shipping_note),
    });
    variantsByProduct.set(pid, list);
  }

  return productRows.map((p) => {
    const id = Number(p.id);
    const dimensions = safeParseObj(String(p.dimensions_json), {
      size: "28 × 22 × 12 cm",
      weight: "550 g",
      strapDrop: "20 cm",
      origin: "Curated by Millonlook",
    });

    return {
      id,
      slug: String(p.slug),
      name: String(p.name),
      silhouette: String(p.silhouette),
      brandLine: String(p.brand_line || "Millonlook Atelier"),
      qualityGrade: String(p.quality_grade || "First Master Copy"),
      category: String(p.category) as BagCategory,
      categoryLabel: String(p.category_label),
      price: Number(p.price),
      costPrice: Number(p.cost_price ?? 2200),
      badge: p.badge ? (String(p.badge) as "NEW IN" | "BESTSELLER") : undefined,
      shortTagline: String(p.short_tagline),
      description: String(p.description),
      details: safeParseArray<string>(String(p.details_json)),
      dimensions,
      care: String(p.care),
      editorialImages: safeParseArray<string>(String(p.editorial_images_json)),
      isActive: Boolean(p.is_active),
      sortOrder: Number(p.sort_order ?? 0),
      variants: variantsByProduct.get(id) || [],
    };
  });
}

export function getProductBySlugFromDb(slug: string): CatalogProduct | undefined {
  return getAllProducts(false).find((p) => p.slug === slug);
}

export function evaluateCoupon(
  codeRaw: string,
  subtotal: number
): {
  valid: boolean;
  code: string;
  discountAmount: number;
  message: string;
  couponId?: number;
} {
  const code = codeRaw.trim().toUpperCase();
  if (!code) {
    return { valid: false, code: "", discountAmount: 0, message: "Enter a coupon code." };
  }

  const db = getDb();
  const row = db
    .prepare("SELECT * FROM coupons WHERE upper(code) = ?")
    .get(code) as Record<string, unknown> | undefined;

  if (!row || !row.is_active) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      message: "Promo code not recognized or currently inactive.",
    };
  }

  if (row.expires_at && Date.parse(String(row.expires_at)) < Date.now()) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      message: "This promo code has expired.",
    };
  }

  if (
    row.max_uses !== null &&
    row.max_uses !== undefined &&
    Number(row.usage_count) >= Number(row.max_uses)
  ) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      message: "This promo code has reached its maximum usage limit.",
    };
  }

  const minSpend = Number(row.min_order_amount ?? 0);
  if (subtotal < minSpend) {
    return {
      valid: false,
      code,
      discountAmount: 0,
      message: `Minimum order of ${minSpend.toLocaleString("en-US")} ৳ required for ${code}.`,
    };
  }

  const type = String(row.discount_type) as "percent" | "fixed";
  const value = Number(row.discount_value);
  const discountAmount =
    type === "fixed"
      ? Math.min(subtotal, Math.max(0, value))
      : Math.min(subtotal, Math.round((subtotal * value) / 100));

  return {
    valid: true,
    code: String(row.code),
    discountAmount,
    couponId: Number(row.id),
    message:
      type === "fixed"
        ? `Promo ${row.code} applied: ${value.toLocaleString("en-US")} ৳ off.`
        : `Promo ${row.code} applied: ${value}% courtesy reduction.`,
  };
}

function safeParseArray<T>(raw: string): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeParseObj<T extends object>(raw: string, fallback: T): T {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}
