import type { Metadata } from "next";
import React, { Suspense } from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { StorefrontShell } from "@/components/StorefrontShell";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://millonlook.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MILLONLOOK — Premium Handbags & Imported Bags in Bangladesh",
    template: "%s | MILLONLOOK",
  },
  description:
    "Shop curated China-imported bags (Chrisbella, Sufei, Classic) and 1:1 first master copy handbags inspired by LV, Dior, Prada & Vogue. Cash on Delivery across Bangladesh.",
  keywords: [
    "Millonlook",
    "handbags Bangladesh",
    "ladies bags Dhaka",
    "Chrisbella bags Bangladesh",
    "Sufei bags",
    "Classic bags",
    "first master copy bags Bangladesh",
    "LV Dior Prada master copy bags",
    "Cash on Delivery bags Bangladesh",
  ],
  openGraph: {
    type: "website",
    locale: "en_BD",
    url: SITE_URL,
    siteName: "MILLONLOOK",
    title: "MILLONLOOK — Premium Handbags & Imported Bags in Bangladesh",
    description:
      "Original China-imported bags (Chrisbella, Sufei, Classic) and 1:1 first master copy editions. Fast Cash on Delivery across Dhaka & all 64 districts.",
    images: [
      {
        url: "/images/hero-editorial.jpg",
        width: 1920,
        height: 1080,
        alt: "MILLONLOOK — Fashion • Style • You",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MILLONLOOK — Premium Handbags & Imported Bags in Bangladesh",
    description:
      "Shop Chrisbella, Sufei, Classic & 1:1 first master copy handbags with Cash on Delivery across Bangladesh.",
    images: ["/images/hero-editorial.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "MILLONLOOK",
    slogan: "Fashion • Style • You",
    url: SITE_URL,
    logo: `${SITE_URL}/images/millonlook-brand-logo.jpg`,
    areaServed: "BD",
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${cormorant.variable} ${inter.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-white text-[#111111]"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
          <StoreProvider>
            <StorefrontShell>{children}</StorefrontShell>
          </StoreProvider>
        </Suspense>
      </body>
    </html>
  );
}
