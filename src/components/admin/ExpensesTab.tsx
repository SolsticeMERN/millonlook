"use client";

import React, { useState } from "react";
import { Plus, Receipt, Trash2, TrendingUp } from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { AdminExpense } from "@/components/admin/types";

interface ExpensesTabProps {
  expenses: AdminExpense[];
  metrics: {
    totalProductSales?: number;
    totalCogs?: number;
    totalExpenses?: number;
    netProfit?: number;
  } | null;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const EXPENSE_CATEGORIES = [
  "Marketing & Meta Ads",
  "China Import / Shipping",
  "Dust Bags & Packaging",
  "Courier Return Loss",
  "Staff & Office",
  "Other",
];

export function ExpensesTab({
  expenses,
  metrics,
  onRefresh,
  onNotify,
}: ExpensesTabProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          amount: Number(amount),
          expenseDate,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Could not record expense.", true);
        return;
      }
      onNotify("Business expense recorded.");
      setTitle("");
      setAmount("");
      setNote("");
      await onRefresh();
    } catch {
      onNotify("Network error adding expense.", true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/admin/expenses/${id}`, { method: "DELETE" });
    if (!res.ok) {
      onNotify("Failed to delete expense.", true);
      return;
    }
    onNotify("Expense removed.");
    await onRefresh();
  };

  const sales = metrics?.totalProductSales ?? 0;
  const cogs = metrics?.totalCogs ?? 0;
  const opex = metrics?.totalExpenses ?? 0;
  const profit = metrics?.netProfit ?? sales - cogs - opex;

  return (
    <div className="space-y-6">
      {/* P&L Profit Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E7E3DD] p-5">
          <p className="micro-label text-[#6B6B6B]">Net Product Sales</p>
          <p className="text-2xl font-editorial font-semibold text-[#111111] mt-2">
            {formatPrice(sales)}
          </p>
          <p className="text-[11px] text-[#6B6B6B] mt-1">Excl. delivery &amp; cancels</p>
        </div>
        <div className="bg-white border border-[#E7E3DD] p-5">
          <p className="micro-label text-[#6B6B6B]">Wholesale Product Cost</p>
          <p className="text-2xl font-editorial font-semibold text-[#111111] mt-2">
            −{formatPrice(cogs)}
          </p>
          <p className="text-[11px] text-[#6B6B6B] mt-1">Based on bag cost price</p>
        </div>
        <div className="bg-white border border-[#E7E3DD] p-5">
          <p className="micro-label text-[#6B6B6B]">Operating Expenses</p>
          <p className="text-2xl font-editorial font-semibold text-[#9E121D] mt-2">
            −{formatPrice(opex)}
          </p>
          <p className="text-[11px] text-[#6B6B6B] mt-1">Ads, packaging &amp; overhead</p>
        </div>
        <div className="bg-[#111111] text-white p-5">
          <div className="flex items-center justify-between">
            <p className="micro-label text-white/70">Estimated Net Profit</p>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-editorial font-semibold mt-2">
            {formatPrice(profit)}
          </p>
          <p className="text-[11px] text-white/70 mt-1">
            {sales > 0 ? `${Math.round((profit / sales) * 100)}% net margin` : "Add orders to track"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Log Expense Form */}
        <div className="lg:col-span-4 bg-white border border-[#E7E3DD] p-5 h-fit">
          <div className="flex items-center gap-2 pb-3 border-b border-[#E7E3DD] mb-4">
            <Receipt className="w-4 h-4 text-[#9E121D]" />
            <h3 className="micro-label text-[#111111]">Log Expense</h3>
          </div>
          <form onSubmit={handleAddExpense} className="space-y-3 text-xs">
            <div>
              <label className="block micro-label text-[#6B6B6B] mb-1">
                Expense Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Facebook Bag Campaign / 100 Dust Bags"
                className="w-full border border-[#E7E3DD] px-3 py-2"
              />
            </div>
            <div>
              <label className="block micro-label text-[#6B6B6B] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-[#E7E3DD] bg-white px-3 py-2"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Amount (৳) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full border border-[#E7E3DD] px-3 py-2"
                />
              </div>
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="w-full border border-[#E7E3DD] px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block micro-label text-[#6B6B6B] mb-1">
                Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full border border-[#E7E3DD] px-3 py-2"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-[#111111] text-white micro-label py-3 hover:bg-[#9E121D] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Record Expense"}</span>
            </button>
          </form>
        </div>

        {/* Expense Ledger */}
        <div className="lg:col-span-8 bg-white border border-[#E7E3DD] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[580px]">
            <thead>
              <tr className="border-b border-[#E7E3DD] bg-[#F7F5F2] text-[10px] tracking-[0.14em] uppercase text-[#6B6B6B]">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Title &amp; Note</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E3DD] text-xs">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[#6B6B6B]">
                    No operating expenses recorded yet. Add Meta Ads, packaging, or import costs on the left.
                  </td>
                </tr>
              ) : (
                expenses.map((ex) => (
                  <tr key={ex.id} className="hover:bg-[#F7F5F2]/40">
                    <td className="py-3 px-4 text-[#6B6B6B]">{ex.expenseDate}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#111111]">{ex.title}</p>
                      {ex.note && (
                        <p className="text-[11px] text-[#6B6B6B]">{ex.note}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#6B6B6B]">{ex.category}</td>
                    <td className="py-3 px-4 font-medium text-[#9E121D]">
                      {formatPrice(ex.amount)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(ex.id)}
                        className="p-1.5 border border-[#E7E3DD] text-[#9E121D] hover:border-[#9E121D] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
