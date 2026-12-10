import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const { error } = await requireStaff("expenses");
  if (error) return error;

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM expenses ORDER BY expense_date DESC, id DESC")
    .all() as Record<string, unknown>[];

  return NextResponse.json({
    expenses: rows.map((e) => ({
      id: Number(e.id),
      title: String(e.title),
      category: String(e.category),
      amount: Number(e.amount),
      expenseDate: String(e.expense_date),
      note: String(e.note || ""),
      createdBy: String(e.created_by),
      createdAt: String(e.created_at),
    })),
  });
}

export async function POST(req: NextRequest) {
  const { staff, error } = await requireStaff("expenses", req);
  if (error) return error;

  try {
    const body = (await req.json()) as {
      title?: string;
      category?: string;
      amount?: number;
      expenseDate?: string;
      note?: string;
    };

    if (!body.title?.trim()) {
      return NextResponse.json(
        { error: "Expense title is required." },
        { status: 400 }
      );
    }

    const amount = Math.max(1, Math.round(Number(body.amount || 0)));
    const now = new Date().toISOString();
    const expenseDate = body.expenseDate?.trim() || now.slice(0, 10);

    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO expenses (title, category, amount, expense_date, note, created_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        body.title.trim(),
        (body.category || "Marketing & Ads").trim(),
        amount,
        expenseDate,
        (body.note || "").trim(),
        staff.fullName,
        now
      );

    return NextResponse.json(
      { ok: true, id: Number(res.lastInsertRowid) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save expense" },
      { status: 400 }
    );
  }
}
