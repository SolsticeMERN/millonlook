import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MILLONLOOK — Premium Handbags & Imported Bags",
    short_name: "MILLONLOOK",
    description:
      "Curated China-imported originals (Chrisbella, Sufei, Classic) and 1:1 first master copy handbags with Cash on Delivery across Bangladesh.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#9E121D",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
