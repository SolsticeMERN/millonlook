import React, { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getCurrentStaff } from "@/lib/auth";
import { getOrderById } from "@/lib/orders";
import { PrintOrderClient } from "@/components/admin/PrintOrderClient";

async function PrintOrderLoader({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  await connection();
  const staff = await getCurrentStaff();
  if (!staff) {
    return (
      <div className="min-h-screen bg-[#F7F5F2] flex flex-col items-center justify-center p-6 text-center">
        <p className="text-sm text-[#111111] mb-3">
          Staff authentication required to print parcel labels or invoices.
        </p>
        <Link
          href="/admin"
          className="bg-[#111111] text-white micro-label px-6 py-3"
        >
          Sign In to Admin Portal
        </Link>
      </div>
    );
  }

  const { orderId } = await params;
  const order = getOrderById(Number(orderId));
  if (!order) {
    return (
      <div className="min-h-screen bg-[#F7F5F2] flex flex-col items-center justify-center p-6 text-center">
        <p className="text-sm text-[#111111] mb-3">Order not found.</p>
        <Link
          href="/admin"
          className="bg-[#111111] text-white micro-label px-6 py-3"
        >
          Back to Admin
        </Link>
      </div>
    );
  }

  return <PrintOrderClient order={order} />;
}

export default function PrintOrderPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-[#6B6B6B]">
          Loading print view...
        </div>
      }
    >
      <PrintOrderLoader params={params} />
    </Suspense>
  );
}
