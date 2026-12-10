import { NextRequest, NextResponse } from "next/server";
import { deleteStaffSession, SESSION_COOKIE_NAME } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  const csrfError = verifySameOrigin(req);
  if (csrfError) return csrfError;

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    deleteStaffSession(token);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return response;
}
