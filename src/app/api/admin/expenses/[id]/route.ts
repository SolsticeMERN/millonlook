import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requireStaff("expenses", req);
  if (error) return error;

  const { id } = await context.params;
  const expenseId = Number(id);
  if (!expenseId) {
    return NextResponse.json({ error: "Invalid expense ID." }, { status: 400 });
  }

  const db = getDb();
  db.prepare("DELETE FROM expenses WHERE id = ?").run(expenseId);
  return NextResponse.json({ ok: true });
}
