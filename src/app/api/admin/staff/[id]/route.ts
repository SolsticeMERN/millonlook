import { NextRequest, NextResponse } from "next/server";
import { invalidateOtherStaffSessions, requireStaff } from "@/lib/auth";
import { hashPassword } from "@/lib/crypto";
import { getDb, StaffRole } from "@/lib/db";
import { getClientIp, logSecurityAudit } from "@/lib/security";

const ALLOWED_ROLES: StaffRole[] = [
  "owner",
  "manager",
  "order_courier",
  "inventory",
];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { staff: currentStaff, error } = await requireStaff("staff", req);
  if (error) return error;

  const { id } = await context.params;
  const staffId = Number(id);
  if (!staffId) {
    return NextResponse.json({ error: "Invalid staff ID." }, { status: 400 });
  }

  try {
    const body = (await req.json()) as {
      role?: StaffRole;
      isActive?: boolean;
      newPassword?: string;
      fullName?: string;
      phone?: string;
    };

    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM staff WHERE id = ?")
      .get(staffId) as Record<string, unknown> | undefined;

    if (!existing) {
      return NextResponse.json({ error: "Staff account not found." }, { status: 404 });
    }

    if (staffId === currentStaff.id && body.isActive === false) {
      return NextResponse.json(
        { error: "You cannot deactivate your own active session." },
        { status: 400 }
      );
    }

    const nextRole =
      body.role && ALLOWED_ROLES.includes(body.role)
        ? body.role
        : (String(existing.role) as StaffRole);

    if (body.newPassword !== undefined && body.newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const nextPasswordHash =
      body.newPassword && body.newPassword.length >= 8
        ? hashPassword(body.newPassword)
        : String(existing.password_hash);

    const nextActive =
      body.isActive !== undefined ? (body.isActive ? 1 : 0) : Number(existing.is_active);

    db.prepare(
      `UPDATE staff
       SET full_name = ?, phone = ?, role = ?, is_active = ?, password_hash = ?
       WHERE id = ?`
    ).run(
      body.fullName?.trim() || String(existing.full_name),
      body.phone !== undefined ? body.phone.trim() : String(existing.phone),
      nextRole,
      nextActive,
      nextPasswordHash,
      staffId
    );

    if (!nextActive || (body.newPassword && body.newPassword.length >= 8)) {
      invalidateOtherStaffSessions(staffId);
    }

    logSecurityAudit({
      actorId: currentStaff.id,
      actorEmail: currentStaff.email,
      action: "staff_updated",
      target: String(existing.email),
      ip: getClientIp(req),
      detail: `Role=${nextRole}, Active=${Boolean(nextActive)}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update staff" },
      { status: 400 }
    );
  }
}
