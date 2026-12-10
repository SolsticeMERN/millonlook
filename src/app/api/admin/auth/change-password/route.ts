import { NextRequest, NextResponse } from "next/server";
import {
  invalidateOtherStaffSessions,
  requireStaff,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { getDb } from "@/lib/db";
import { getClientIp, logSecurityAudit } from "@/lib/security";

export async function POST(req: NextRequest) {
  const { staff, error } = await requireStaff(undefined, req);
  if (error) return error;

  try {
    const body = (await req.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };

    const currentPassword = body.currentPassword || "";
    const newPassword = body.newPassword || "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const db = getDb();
    const row = db
      .prepare("SELECT password_hash FROM staff WHERE id = ?")
      .get(staff.id) as { password_hash: string } | undefined;

    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 401 }
      );
    }

    const nextHash = hashPassword(newPassword);
    db.prepare("UPDATE staff SET password_hash = ? WHERE id = ?").run(
      nextHash,
      staff.id
    );

    const currentToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    invalidateOtherStaffSessions(staff.id, currentToken);

    logSecurityAudit({
      actorId: staff.id,
      actorEmail: staff.email,
      action: "password_changed_self",
      ip: getClientIp(req),
    });

    return NextResponse.json({
      ok: true,
      message: "Password updated and all other sessions signed out.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to change password." },
      { status: 500 }
    );
  }
}
