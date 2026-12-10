import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Admin Operations Portal | MILLONLOOK",
  description: "Millonlook inventory, orders, staff, CRM, and Steadfast courier console.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
