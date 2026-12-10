import type { Metadata } from "next";
import React from "react";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — Cash on Delivery across Bangladesh",
  description:
    "Complete your Millonlook handbag order with Cash on Delivery across Dhaka (60 ৳), Sub Dhaka (70 ৳), and Outside Dhaka (120 ৳).",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
