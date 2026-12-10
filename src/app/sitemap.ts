import type { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/db";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://millonlook.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticLastMod = new Date("2026-12-06T00:00:00Z");
  const products = getAllProducts(false);

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE_URL}/bags/${product.slug}`,
    lastModified: staticLastMod,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: staticLastMod,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/bags`,
      lastModified: staticLastMod,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...productEntries,
  ];
}
