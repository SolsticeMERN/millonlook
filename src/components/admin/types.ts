import { BagCategory } from "@/data/catalog";
import { OrderStatus, StaffRole } from "@/lib/db";

export type AdminTabKey =
  | "overview"
  | "products"
  | "stock"
  | "orders"
  | "customers"
  | "coupons"
  | "expenses"
  | "staff"
  | "settings";

export interface AdminStaffSession {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: StaffRole;
  permissions: string[];
}

export interface AdminVariant {
  id: string;
  sku: string;
  colorName: string;
  editionLabel: string;
  colorHex: string;
  leatherFinish: "Textured Calfskin" | "Smooth Calfskin" | "Full-Grain Grained";
  image: string;
  galleryImages: string[];
  stockQty: number;
  lowStockThreshold: number;
  inStock: boolean;
  shippingNote: string;
}

export interface AdminProduct {
  id: number;
  slug: string;
  name: string;
  silhouette: string;
  brandLine: string;
  qualityGrade: string;
  category: BagCategory;
  categoryLabel: string;
  price: number;
  costPrice: number;
  badge?: "NEW IN" | "BESTSELLER";
  shortTagline: string;
  description: string;
  isActive: boolean;
  variants: AdminVariant[];
}

export interface AdminOrderItem {
  id: number;
  productSlug: string;
  variantId: string;
  productName: string;
  editionLabel: string;
  colorName: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface AdminOrder {
  id: number;
  orderNumber: string;
  customerId: number | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryZone: "inside_dhaka" | "sub_dhaka" | "outside_dhaka";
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
  riskLevel?: "low" | "review" | "high";
  riskReasons?: string[];
  createdAt: string;
  updatedAt: string;
  items: AdminOrderItem[];
}

export interface AdminCoupon {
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

export interface AdminExpense {
  id: number;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
  note: string;
  createdBy: string;
  createdAt: string;
}

export interface AdminCustomer {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  zone: string;
  notes: string;
  tags: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string | null;
}

export interface AdminStaffMember {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: StaffRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface StockRow {
  productId: number;
  productSlug: string;
  productName: string;
  brandLine: string;
  qualityGrade: string;
  price: number;
  isActive: boolean;
  variantId: string;
  sku: string;
  colorName: string;
  colorHex: string;
  image: string;
  stockQty: number;
  lowStockThreshold: number;
  inStock: boolean;
}

export interface StockMovementRow {
  id: number;
  variant_id: string;
  product_name: string;
  delta: number;
  new_qty: number;
  reason: string;
  actor_name: string;
  created_at: string;
}
