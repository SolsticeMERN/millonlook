export type BagCategory =
  | "totes"
  | "crossbody"
  | "shoulder"
  | "small-leather"
  | "accessories";

export interface BagVariant {
  id: string;
  colorName: string;
  editionLabel: string;
  colorHex: string;
  leatherFinish: "Textured Calfskin" | "Smooth Calfskin" | "Full-Grain Grained";
  image: string;
  galleryImages: string[];
  inStock: boolean;
  shippingNote: string;
}

export interface BagProduct {
  slug: string;
  name: string;
  silhouette: string;
  category: BagCategory;
  categoryLabel: string;
  price: number;
  badge?: "NEW IN" | "BESTSELLER";
  shortTagline: string;
  description: string;
  details: string[];
  dimensions: {
    size: string;
    weight: string;
    strapDrop: string;
    origin: string;
  };
  care: string;
  editorialImages: string[];
  variants: BagVariant[];
}

export const CATEGORY_LABELS: Record<BagCategory | "all", string> = {
  all: "Bags",
  totes: "Totes",
  crossbody: "Crossbody",
  shoulder: "Shoulder Bags",
  "small-leather": "Small Leather Goods",
  accessories: "Accessories",
};

export const SIGNATURE_SILHOUETTES = [
  {
    name: "Luna",
    slug: "luna-tote",
    image: "/images/bag-luna-camel.jpg",
    category: "totes" as BagCategory,
  },
  {
    name: "Vela",
    slug: "vela-crossbody",
    image: "/images/bag-vela-cherry.jpg",
    category: "crossbody" as BagCategory,
  },
  {
    name: "Solis",
    slug: "solis-dome",
    image: "/images/bag-solis-taupe.jpg",
    category: "shoulder" as BagCategory,
  },
  {
    name: "Aurelia",
    slug: "aurelia-atelier",
    image: "/images/bento-feature.jpg",
    category: "totes" as BagCategory,
  },
  {
    name: "Noor",
    slug: "noor-mini-tote",
    image: "/images/bag-luna-obsidian.jpg",
    category: "totes" as BagCategory,
  },
  {
    name: "Kora",
    slug: "kora-crimson",
    image: "/images/bag-luna-crimson.jpg",
    category: "shoulder" as BagCategory,
  },
  {
    name: "Mila",
    slug: "mila-dome-noir",
    image: "/images/bag-solis-obsidian.jpg",
    category: "small-leather" as BagCategory,
  },
];

export function formatPrice(amount: number): string {
  return `${amount.toLocaleString("en-US")} ৳`;
}

export const DELIVERY_ZONES = {
  inside_dhaka: {
    id: "inside_dhaka" as const,
    label: "Inside Dhaka",
    fee: 60,
    eta: "Express 24–48 hour doorstep courier",
  },
  sub_dhaka: {
    id: "sub_dhaka" as const,
    label: "Sub Dhaka",
    fee: 70,
    eta: "Savar, Gazipur, Keraniganj, Narayanganj (24–48h)",
  },
  outside_dhaka: {
    id: "outside_dhaka" as const,
    label: "Outside Dhaka",
    fee: 120,
    eta: "Nationwide all 64 districts (2–4 business days)",
  },
};

export type DeliveryZoneId = keyof typeof DELIVERY_ZONES;

export const PRODUCTS: BagProduct[] = [
  {
    slug: "luna-tote",
    name: "LUNA",
    silhouette: "Luna",
    category: "totes",
    categoryLabel: "Totes",
    price: 5800,
    badge: "BESTSELLER",
    shortTagline: "Sculpted winged tote in full-grain pebbled calfskin",
    description:
      "Conceived around fluid architectural folds, the Luna Tote balances generous everyday capacity with soft, organic curves. Its side gussets can be worn open for a sculptural silhouette or folded inward for a compact profile.",
    details: [
      "Certified full-grain Italian pebbled calfskin",
      "Hand-painted tonal edge glazing and reinforced saddle seams",
      "Micro-suede bonded interior with removable zippered leather pouch",
      "Custom brushed gold-tone central toggle clasp",
    ],
    dimensions: {
      size: "32 × 27 × 17 cm",
      weight: "740 g",
      strapDrop: "22 cm twin rolled handles",
      origin: "Handcrafted in Ubrique & Milan partner ateliers",
    },
    care: "Store upright inside the Millonlook organic cotton dust bag. Wipe gently with a soft dry cloth and avoid prolonged moisture or direct heat.",
    editorialImages: [
      "/images/bento-feature.jpg",
      "/images/editorial-crimson-still.jpg",
      "/images/editorial-crimson-silk.jpg",
    ],
    variants: [
      {
        id: "luna-camel",
        colorName: "Camel",
        editionLabel: "EDITION TEXTURED CAMEL",
        colorHex: "#A8744B",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-luna-camel.jpg",
        galleryImages: [
          "/images/bag-luna-camel.jpg",
          "/images/editorial-crimson-still.jpg",
          "/images/detail-luna-camel.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — complimentary express delivery within 24h",
      },
      {
        id: "luna-obsidian",
        colorName: "Obsidian",
        editionLabel: "EDITION GRAINED OBSIDIAN",
        colorHex: "#171717",
        leatherFinish: "Full-Grain Grained",
        image: "/images/bag-luna-obsidian.jpg",
        galleryImages: [
          "/images/bag-luna-obsidian.jpg",
          "/images/editorial-obsidian-still.jpg",
          "/images/detail-luna-obsidian.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — complimentary express delivery within 24h",
      },
      {
        id: "luna-crimson",
        colorName: "Crimson",
        editionLabel: "EDITION MILLONLOOK CRIMSON",
        colorHex: "#9E121D",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-luna-crimson.jpg",
        galleryImages: [
          "/images/bag-luna-crimson.jpg",
          "/images/editorial-luna-crimson-stone.jpg",
          "/images/detail-luna-crimson.jpg",
        ],
        inStock: true,
        shippingNote: "Limited atelier edition — ships in 24h",
      },
    ],
  },
  {
    slug: "vela-crossbody",
    name: "VELA",
    silhouette: "Vela",
    category: "crossbody",
    categoryLabel: "Crossbody",
    price: 5200,
    badge: "NEW IN",
    shortTagline: "Architectural rectangular crossbody with slender curved strap",
    description:
      "Defined by razor-sharp geometry and a continuous curved shoulder strap, the Vela Crossbody brings minimalist precision to daily carry. Smooth box-calfskin gives its clean lines a luminous, museum-grade finish.",
    details: [
      "Supple full-grain smooth box calfskin",
      "Articulated brass bridge hardware at strap anchors",
      "Hidden magnetic top closure with dual interior card slots",
      "Fits all flagship smartphones, cardholder, and essentials",
    ],
    dimensions: {
      size: "24 × 17 × 6.5 cm",
      weight: "430 g",
      strapDrop: "Adjustable 44–54 cm crossbody / shoulder drop",
      origin: "Handcrafted by master leather artisans",
    },
    care: "Smooth calfskin develops a rich patina with wear. Buff lightly with a microfiber cloth and store stuffed with acid-free tissue.",
    editorialImages: [
      "/images/editorial-stone-still.jpg",
      "/images/editorial-crimson-silk.jpg",
      "/images/bento-feature.jpg",
    ],
    variants: [
      {
        id: "vela-cherry",
        colorName: "Black Cherry",
        editionLabel: "EDITION SMOOTH BLACK CHERRY",
        colorHex: "#4D1B22",
        leatherFinish: "Smooth Calfskin",
        image: "/images/bag-vela-cherry.jpg",
        galleryImages: [
          "/images/bag-vela-cherry.jpg",
          "/images/editorial-stone-still.jpg",
          "/images/detail-vela-cherry.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — complimentary express delivery within 24h",
      },
      {
        id: "vela-obsidian",
        colorName: "Obsidian",
        editionLabel: "EDITION SMOOTH OBSIDIAN",
        colorHex: "#191919",
        leatherFinish: "Smooth Calfskin",
        image: "/images/bag-vela-obsidian.jpg",
        galleryImages: [
          "/images/bag-vela-obsidian.jpg",
          "/images/editorial-vela-obsidian-stone.jpg",
          "/images/detail-vela-obsidian.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — complimentary express delivery within 24h",
      },
      {
        id: "vela-camel",
        colorName: "Camel",
        editionLabel: "EDITION SMOOTH CAMEL",
        colorHex: "#AE764A",
        leatherFinish: "Smooth Calfskin",
        image: "/images/bag-vela-camel.jpg",
        galleryImages: [
          "/images/bag-vela-camel.jpg",
          "/images/editorial-vela-camel-crimson.jpg",
          "/images/detail-vela-camel.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 2–3 business days",
      },
    ],
  },
  {
    slug: "solis-dome",
    name: "SOLIS",
    silhouette: "Solis",
    category: "shoulder",
    categoryLabel: "Shoulder Bags",
    price: 5400,
    badge: "BESTSELLER",
    shortTagline: "Soft-pleated sculptural dome handbag with arched handle",
    description:
      "Inspired by draped classical stone, the Solis Dome is hand-pleated by a single artisan over wooden forms to hold its signature radiating silhouette permanently without sacrificing softness to the touch.",
    details: [
      "Hand-pleated full-grain grained calfskin",
      "Sculpted padded top handle + detachable crossbody strap",
      "Double-gusset interior lined in brushed organic cotton twill",
      "Discreet interior zip pocket and embossed Millonlook stamp",
    ],
    dimensions: {
      size: "23 × 22 × 12 cm",
      weight: "560 g",
      strapDrop: "11 cm top handle + 52 cm detachable strap",
      origin: "Hand-molded in small numbered batches",
    },
    care: "Maintain pleated tension by keeping tissue paper inside when stored upright away from direct sunlight.",
    editorialImages: [
      "/images/editorial-sage-still.jpg",
      "/images/editorial-crimson-silk.jpg",
      "/images/editorial-stone-still.jpg",
    ],
    variants: [
      {
        id: "solis-taupe",
        colorName: "Stone Taupe",
        editionLabel: "EDITION TEXTURED STONE TAUPE",
        colorHex: "#9A8876",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-solis-taupe.jpg",
        galleryImages: [
          "/images/bag-solis-taupe.jpg",
          "/images/editorial-sage-still.jpg",
          "/images/detail-solis-taupe.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — complimentary express delivery within 24h",
      },
      {
        id: "solis-obsidian",
        colorName: "Obsidian",
        editionLabel: "EDITION GRAINED OBSIDIAN",
        colorHex: "#18181A",
        leatherFinish: "Full-Grain Grained",
        image: "/images/bag-solis-obsidian.jpg",
        galleryImages: [
          "/images/bag-solis-obsidian.jpg",
          "/images/editorial-solis-obsidian-stone.jpg",
          "/images/detail-solis-obsidian.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — complimentary express delivery within 24h",
      },
      {
        id: "solis-crimson",
        colorName: "Crimson",
        editionLabel: "EDITION TEXTURED CRIMSON",
        colorHex: "#8F1420",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-solis-crimson.jpg",
        galleryImages: [
          "/images/bag-solis-crimson.jpg",
          "/images/editorial-solis-crimson-stone.jpg",
          "/images/detail-solis-crimson.jpg",
        ],
        inStock: true,
        shippingNote: "Atelier capsule — ships within 24h",
      },
    ],
  },
  {
    slug: "aurelia-atelier",
    name: "AURELIA",
    silhouette: "Aurelia",
    category: "totes",
    categoryLabel: "Totes",
    price: 6400,
    badge: "NEW IN",
    shortTagline: "Structured atelier carryall with crimson silk foulard accent",
    description:
      "The Aurelia Atelier Carryall pairs architectural upright walls with generous rolled handles designed for effortless shoulder or forearm wear. Delivered with a removable Millonlook crimson mulberry silk foulard.",
    details: [
      "Full-grain vegetable-tanned pebbled leather",
      "Includes removable 100% crimson mulberry silk scarf",
      "Fits a 14-inch laptop, notebook, and daily travel essentials",
      "Protective solid base studs and reinforced saddle stitching",
    ],
    dimensions: {
      size: "35 × 29 × 16 cm",
      weight: "860 g",
      strapDrop: "24 cm rolled shoulder handles",
      origin: "Crafted in limited seasonal editions",
    },
    care: "Untie silk foulard before conditioning leather. Spot-clean silk cold only.",
    editorialImages: [
      "/images/bento-feature.jpg",
      "/images/editorial-crimson-silk.jpg",
      "/images/editorial-crimson-still.jpg",
    ],
    variants: [
      {
        id: "aurelia-camel",
        colorName: "Camel & Silk",
        editionLabel: "EDITION PEBBLED CAMEL + CRIMSON SILK",
        colorHex: "#A8744B",
        leatherFinish: "Textured Calfskin",
        image: "/images/bento-feature.jpg",
        galleryImages: [
          "/images/bento-feature.jpg",
          "/images/editorial-crimson-silk.jpg",
          "/images/detail-luna-camel.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — complimentary express delivery within 24h",
      },
      {
        id: "aurelia-obsidian",
        colorName: "Obsidian",
        editionLabel: "EDITION GRAINED OBSIDIAN",
        colorHex: "#141414",
        leatherFinish: "Full-Grain Grained",
        image: "/images/bag-luna-obsidian.jpg",
        galleryImages: [
          "/images/bag-luna-obsidian.jpg",
          "/images/editorial-obsidian-still.jpg",
          "/images/detail-luna-obsidian.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 24h",
      },
    ],
  },
  {
    slug: "noor-mini-tote",
    name: "NOOR",
    silhouette: "Noor",
    category: "totes",
    categoryLabel: "Totes",
    price: 4900,
    shortTagline: "Compact winged tote proportioned from day to evening",
    description:
      "Distilling our iconic folded-wing geometry into an intimate silhouette, the Noor Mini Tote offers crisp structure and effortless versatility in deep obsidian and warm camel leathers.",
    details: [
      "Supple grained calfskin with soft suede interior",
      "Winged side gussets fold cleanly inward",
      "Twin rolled handles plus concealed D-rings for strap attachment",
    ],
    dimensions: {
      size: "25 × 20 × 13 cm",
      weight: "520 g",
      strapDrop: "16 cm handle drop",
      origin: "Handcrafted in partner European ateliers",
    },
    care: "Brush gently with a soft dry cloth and store upright in dust bag.",
    editorialImages: [
      "/images/editorial-obsidian-still.jpg",
      "/images/editorial-crimson-still.jpg",
      "/images/bento-feature.jpg",
    ],
    variants: [
      {
        id: "noor-obsidian",
        colorName: "Obsidian",
        editionLabel: "EDITION TEXTURED OBSIDIAN",
        colorHex: "#151517",
        leatherFinish: "Full-Grain Grained",
        image: "/images/bag-luna-obsidian.jpg",
        galleryImages: [
          "/images/bag-luna-obsidian.jpg",
          "/images/editorial-obsidian-still.jpg",
          "/images/detail-luna-obsidian.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 24h",
      },
      {
        id: "noor-camel",
        colorName: "Camel",
        editionLabel: "EDITION TEXTURED CAMEL",
        colorHex: "#A8744B",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-luna-camel.jpg",
        galleryImages: [
          "/images/bag-luna-camel.jpg",
          "/images/editorial-crimson-still.jpg",
          "/images/detail-luna-camel.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 24h",
      },
      {
        id: "noor-crimson",
        colorName: "Crimson",
        editionLabel: "EDITION CRIMSON EDITION",
        colorHex: "#9E121D",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-luna-crimson.jpg",
        galleryImages: [
          "/images/bag-luna-crimson.jpg",
          "/images/editorial-luna-crimson-stone.jpg",
          "/images/detail-luna-crimson.jpg",
        ],
        inStock: true,
        shippingNote: "Limited stock — ships within 24h",
      },
    ],
  },
  {
    slug: "kora-crimson",
    name: "KORA",
    silhouette: "Kora",
    category: "shoulder",
    categoryLabel: "Shoulder Bags",
    price: 5600,
    badge: "NEW IN",
    shortTagline: "Signature Millonlook crimson winged shoulder bag",
    description:
      "Finished in Millonlook's house crimson dye, the Kora brings vivid architectural depth to tonal wardrobes while preserving the quiet restraint of our sculptural leatherwork.",
    details: [
      "Deep drum-dyed crimson pebbled calfskin",
      "Hand-burnished edges in tonal lacquer",
      "Interior slip pocket and solid brass clasp detail",
    ],
    dimensions: {
      size: "29 × 24 × 14 cm",
      weight: "640 g",
      strapDrop: "21 cm shoulder drop",
      origin: "Numbered house capsule",
    },
    care: "Avoid contact with light raw denim; store in breathable cotton dust bag.",
    editorialImages: [
      "/images/editorial-crimson-silk.jpg",
      "/images/editorial-crimson-still.jpg",
      "/images/editorial-stone-still.jpg",
    ],
    variants: [
      {
        id: "kora-crimson",
        colorName: "Millonlook Crimson",
        editionLabel: "EDITION HOUSE CRIMSON",
        colorHex: "#9E121D",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-luna-crimson.jpg",
        galleryImages: [
          "/images/bag-luna-crimson.jpg",
          "/images/editorial-luna-crimson-stone.jpg",
          "/images/detail-luna-crimson.jpg",
        ],
        inStock: true,
        shippingNote: "House signature — complimentary express shipping",
      },
      {
        id: "kora-cherry",
        colorName: "Black Cherry",
        editionLabel: "EDITION SMOOTH BLACK CHERRY",
        colorHex: "#4D1B22",
        leatherFinish: "Smooth Calfskin",
        image: "/images/bag-vela-cherry.jpg",
        galleryImages: [
          "/images/bag-vela-cherry.jpg",
          "/images/editorial-stone-still.jpg",
          "/images/detail-vela-cherry.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 24h",
      },
    ],
  },
  {
    slug: "mila-dome-noir",
    name: "MILA",
    silhouette: "Mila",
    category: "small-leather",
    categoryLabel: "Small Leather Goods",
    price: 4200,
    shortTagline: "Petite pleated evening dome in grained obsidian calfskin",
    description:
      "Sculpted to fit effortlessly in the hand or on the wrist, the Mila Dome transforms our pleated architecture into an evening-ready miniature leather object.",
    details: [
      "Fine hand-pleated grained calfskin",
      "Padded sculptural handle with concealed magnetic gusset",
      "Sized for phone, keys, lipstick, and evening cardholder",
    ],
    dimensions: {
      size: "19 × 18 × 10 cm",
      weight: "390 g",
      strapDrop: "9.5 cm handle + optional slim chain/leather strap",
      origin: "Handcrafted in small batches",
    },
    care: "Store upright stuffed with tissue paper.",
    editorialImages: [
      "/images/editorial-obsidian-still.jpg",
      "/images/editorial-sage-still.jpg",
      "/images/editorial-crimson-silk.jpg",
    ],
    variants: [
      {
        id: "mila-obsidian",
        colorName: "Obsidian",
        editionLabel: "EDITION GRAINED OBSIDIAN",
        colorHex: "#18181A",
        leatherFinish: "Full-Grain Grained",
        image: "/images/bag-solis-obsidian.jpg",
        galleryImages: [
          "/images/bag-solis-obsidian.jpg",
          "/images/editorial-solis-obsidian-stone.jpg",
          "/images/detail-solis-obsidian.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 24h",
      },
      {
        id: "mila-taupe",
        colorName: "Stone Taupe",
        editionLabel: "EDITION STONE TAUPE",
        colorHex: "#9A8876",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-solis-taupe.jpg",
        galleryImages: [
          "/images/bag-solis-taupe.jpg",
          "/images/editorial-sage-still.jpg",
          "/images/detail-solis-taupe.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 24h",
      },
      {
        id: "mila-crimson",
        colorName: "Crimson",
        editionLabel: "EDITION TEXTURED CRIMSON",
        colorHex: "#8F1420",
        leatherFinish: "Textured Calfskin",
        image: "/images/bag-solis-crimson.jpg",
        galleryImages: [
          "/images/bag-solis-crimson.jpg",
          "/images/editorial-solis-crimson-stone.jpg",
          "/images/detail-solis-crimson.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 24h",
      },
    ],
  },
  {
    slug: "sola-slim-crossbody",
    name: "SOLA",
    silhouette: "Vela",
    category: "accessories",
    categoryLabel: "Accessories",
    price: 3800,
    shortTagline: "Minimalist evening shoulder pouch & card organizer",
    description:
      "Sleek, flat-profile leather carry engineered for effortless movement. Pairs smooth Italian calfskin with understated brushed brass loops.",
    details: [
      "Smooth vegetable-tanned calfskin",
      "Three integrated card pockets inside",
      "Removable shoulder strap converts to clutch",
    ],
    dimensions: {
      size: "22 × 14 × 4.5 cm",
      weight: "310 g",
      strapDrop: "48 cm strap drop",
      origin: "Handcrafted in partner European ateliers",
    },
    care: "Wipe with soft dry cloth; avoid sharp contact.",
    editorialImages: [
      "/images/editorial-stone-still.jpg",
      "/images/editorial-crimson-silk.jpg",
    ],
    variants: [
      {
        id: "sola-camel",
        colorName: "Camel",
        editionLabel: "EDITION SMOOTH CAMEL",
        colorHex: "#AE764A",
        leatherFinish: "Smooth Calfskin",
        image: "/images/bag-vela-camel.jpg",
        galleryImages: [
          "/images/bag-vela-camel.jpg",
          "/images/editorial-vela-camel-crimson.jpg",
          "/images/detail-vela-camel.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 24h",
      },
      {
        id: "sola-cherry",
        colorName: "Black Cherry",
        editionLabel: "EDITION SMOOTH BLACK CHERRY",
        colorHex: "#4D1B22",
        leatherFinish: "Smooth Calfskin",
        image: "/images/bag-vela-cherry.jpg",
        galleryImages: [
          "/images/bag-vela-cherry.jpg",
          "/images/editorial-stone-still.jpg",
          "/images/detail-vela-cherry.jpg",
        ],
        inStock: true,
        shippingNote: "In stock — ships within 24h",
      },
    ],
  },
];

export function getProductBySlug(slug: string): BagProduct | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
