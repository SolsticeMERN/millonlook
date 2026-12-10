import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { fetchSteadfastBalance } from "@/lib/steadfast";

export async function GET() {
  const { error } = await requireStaff("courier");
  if (error) return error;

  try {
    const result = await fetchSteadfastBalance();
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not retrieve Steadfast merchant balance.",
      },
      { status: 500 }
    );
  }
}
