import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getDb, StaffRole } from "@/lib/db";
import { generateSessionToken } from "@/lib/crypto";
import { verifySameOrigin } from "@/lib/security";

export const SESSION_COOKIE_NAME = "millonlook_staff_session";

export interface StaffMember {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: StaffRole;
  isActive: boolean;
  lastLoginAt: string | null;
}

export const ROLE_LABELS: Record<StaffRole, string> = {
  owner: "Owner (Full Access)",
  manager: "Operations Manager",
  order_courier: "Order & Courier Staff",
  inventory: "Inventory & Product Staff",
};

export const ROLE_PERMISSIONS: Record<StaffRole, string[]> = {
  owner: [
    "overview",
    "products",
    "stock",
    "orders",
    "courier",
    "customers",
    "coupons",
    "expenses",
    "staff",
    "settings",
  ],
  manager: [
    "overview",
    "products",
    "stock",
    "orders",
    "courier",
    "customers",
    "coupons",
    "expenses",
    "settings",
  ],
  order_courier: ["overview", "orders", "courier", "customers"],
  inventory: ["overview", "products", "stock"],
};

export function createStaffSession(staffId: number): string {
  const db = getDb();
  const token = generateSessionToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7); // 7 days

  db.prepare(
    "INSERT INTO sessions (token, staff_id, expires_at, created_at) VALUES (?, ?, ?, ?)"
  ).run(token, staffId, expiresAt.toISOString(), now.toISOString());

  db.prepare("UPDATE staff SET last_login_at = ? WHERE id = ?").run(
    now.toISOString(),
    staffId
  );

  return token;
}

export function deleteStaffSession(token: string) {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function invalidateOtherStaffSessions(
  staffId: number,
  keepToken?: string
) {
  const db = getDb();
  if (keepToken) {
    db.prepare(
      "DELETE FROM sessions WHERE staff_id = ? AND token != ?"
    ).run(staffId, keepToken);
  } else {
    db.prepare("DELETE FROM sessions WHERE staff_id = ?").run(staffId);
  }
}

export async function getCurrentStaff(): Promise<StaffMember | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT s.id, s.full_name, s.email, s.phone, s.role, s.is_active, s.last_login_at, sess.expires_at
       FROM sessions sess
       JOIN staff s ON s.id = sess.staff_id
       WHERE sess.token = ?`
    )
    .get(token) as Record<string, unknown> | undefined;

  if (!row) return null;
  if (!row.is_active) return null;

  const expiresAt = Date.parse(String(row.expires_at));
  if (Number.isNaN(expiresAt) || expiresAt < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  return {
    id: Number(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    role: String(row.role) as StaffRole,
    isActive: Boolean(row.is_active),
    lastLoginAt: row.last_login_at ? String(row.last_login_at) : null,
  };
}

export async function requireStaff(
  requiredSection?: string | string[],
  req?: NextRequest
): Promise<
  | { staff: StaffMember; error: null }
  | { staff: null; error: NextResponse }
> {
  if (req) {
    const csrfError = verifySameOrigin(req);
    if (csrfError) {
      return { staff: null, error: csrfError };
    }
  }

  const staff = await getCurrentStaff();
  if (!staff) {
    return {
      staff: null,
      error: NextResponse.json(
        { error: "Authentication required. Please sign in to Millonlook Admin." },
        { status: 401 }
      ),
    };
  }

  if (requiredSection) {
    const allowed = ROLE_PERMISSIONS[staff.role] || [];
    const needed = Array.isArray(requiredSection)
      ? requiredSection
      : [requiredSection];
    if (!needed.some((sec) => allowed.includes(sec))) {
      return {
        staff: null,
        error: NextResponse.json(
          { error: "Your staff role does not have permission for this action." },
          { status: 403 }
        ),
      };
    }
  }

  return { staff, error: null };
}
