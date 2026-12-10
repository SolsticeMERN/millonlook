import { NextResponse } from "next/server";
import { getCurrentStaff, ROLE_PERMISSIONS } from "@/lib/auth";

export async function GET() {
  const staff = await getCurrentStaff();
  if (!staff) {
    return NextResponse.json({ staff: null }, { status: 401 });
  }
  return NextResponse.json({
    staff: {
      ...staff,
      permissions: ROLE_PERMISSIONS[staff.role] || [],
    },
  });
}
