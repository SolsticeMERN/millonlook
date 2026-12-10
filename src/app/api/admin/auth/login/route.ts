import { NextRequest, NextResponse } from "next/server";
import { getDb, StaffRole } from "@/lib/db";
import { verifyPassword } from "@/lib/crypto";
import {
  createStaffSession,
  ROLE_PERMISSIONS,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  logSecurityAudit,
  resetRateLimit,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: NextRequest) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const ip = getClientIp(req);

  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const ipLimit = checkRateLimit(`login:ip:${ip}`, 20, 15 * 60_000);
    const acctLimit = checkRateLimit(
      `login:acct:${ip}:${email}`,
      8,
      15 * 60_000
    );
    if (!ipLimit.allowed || !acctLimit.allowed) {
      const retryAfter = Math.max(
        ipLimit.retryAfterSec,
        acctLimit.retryAfterSec
      );
      logSecurityAudit({
        actorEmail: email,
        action: "login_rate_limited",
        ip,
      });
      return NextResponse.json(
        {
          error: `Too many failed login attempts. Try again in ${Math.ceil(
            retryAfter / 60
          )} minute(s).`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfter) },
        }
      );
    }

    const db = getDb();
    const row = db
      .prepare("SELECT * FROM staff WHERE lower(email) = ?")
      .get(email) as Record<string, unknown> | undefined;

    if (!row || !verifyPassword(password, String(row.password_hash))) {
      logSecurityAudit({
        actorEmail: email,
        action: "login_failed",
        ip,
        detail: "Invalid credentials",
      });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (!row.is_active) {
      logSecurityAudit({
        actorId: Number(row.id),
        actorEmail: email,
        action: "login_blocked_inactive",
        ip,
      });
      return NextResponse.json(
        { error: "This staff account is deactivated. Contact the Owner." },
        { status: 403 }
      );
    }

    resetRateLimit(`login:acct:${ip}:${email}`);

    const staffId = Number(row.id);
    const token = createStaffSession(staffId);
    const role = String(row.role) as StaffRole;

    logSecurityAudit({
      actorId: staffId,
      actorEmail: email,
      action: "login_success",
      ip,
      detail: `Role=${role}`,
    });

    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const response = NextResponse.json({
      staff: {
        id: staffId,
        fullName: String(row.full_name),
        email: String(row.email),
        phone: String(row.phone),
        role,
        permissions: ROLE_PERMISSIONS[role] || [],
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: isHttps,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Login failed" },
      { status: 500 }
    );
  }
}
