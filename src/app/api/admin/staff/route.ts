import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { hashPassword } from "@/lib/crypto";
import { getDb, StaffRole } from "@/lib/db";
import { getClientIp, logSecurityAudit } from "@/lib/security";

const ALLOWED_ROLES: StaffRole[] = [
  "owner",
  "manager",
  "order_courier",
  "inventory",
];

export async function GET() {
  const { error } = await requireStaff("staff");
  if (error) return error;

  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, full_name, email, phone, role, is_active, last_login_at, created_at FROM staff ORDER BY id ASC"
    )
    .all() as Record<string, unknown>[];

  return NextResponse.json({
    staffList: rows.map((r) => ({
      id: Number(r.id),
      fullName: String(r.full_name),
      email: String(r.email),
      phone: String(r.phone),
      role: String(r.role) as StaffRole,
      isActive: Boolean(r.is_active),
      lastLoginAt: r.last_login_at ? String(r.last_login_at) : null,
      createdAt: String(r.created_at),
    })),
  });
}

export async function POST(req: NextRequest) {
  const { staff, error } = await requireStaff("staff", req);
  if (error) return error;

  try {
    const body = (await req.json()) as {
      fullName?: string;
      email?: string;
      phone?: string;
      role?: StaffRole;
      password?: string;
    };

    if (!body.fullName?.trim() || !body.email?.trim() || !body.password) {
      return NextResponse.json(
        { error: "Name, email, and initial password are required." },
        { status: 400 }
      );
    }

    if (body.password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const role: StaffRole = ALLOWED_ROLES.includes(body.role as StaffRole)
      ? (body.role as StaffRole)
      : "order_courier";
    const email = body.email.trim().toLowerCase();

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM staff WHERE lower(email) = ?")
      .get(email);
    if (existing) {
      return NextResponse.json(
        { error: "A staff member with that email already exists." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const res = db
      .prepare(
        `INSERT INTO staff (full_name, email, phone, role, password_hash, is_active, created_at)
         VALUES (?, ?, ?, ?, ?, 1, ?)`
      )
      .run(
        body.fullName.trim(),
        email,
        (body.phone || "").trim(),
        role,
        hashPassword(body.password),
        now
      );

    logSecurityAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "staff_created",
      target: email,
      ip: getClientIp(req),
      detail: `Role=${role}`,
    });

    return NextResponse.json(
      {
        staff: {
          id: Number(res.lastInsertRowid),
          fullName: body.fullName.trim(),
          email,
          phone: (body.phone || "").trim(),
          role,
          isActive: true,
          lastLoginAt: null,
          createdAt: now,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to add staff member" },
      { status: 400 }
    );
  }
}
