"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { BagProduct, PRODUCTS } from "@/data/catalog";

const emptySubscribe = () => () => {};

/** Returns false during SSR and React hydration, then true on the client. */
export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export interface CartItem {
  productSlug: string;
  variantId: string;
  name: string;
  editionLabel: string;
  colorName: string;
  price: number;
  image: string;
  quantity: number;
}

export interface WishlistItem {
  productSlug: string;
  variantId: string;
  name: string;
  editionLabel: string;
  price: number;
  image: string;
}

export interface LiveSiteSettings {
  announcement_text: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image: string;
  fee_inside_dhaka: number;
  fee_sub_dhaka: number;
  fee_outside_dhaka: number;
  bkash_merchant_number: string;
  contact_phone: string;
  whatsapp_number: string;
  contact_email: string;
  store_address: string;
  facebook_url: string;
  instagram_url: string;
  meta_pixel_id: string;
  ga_measurement_id: string;
}

export interface LiveCatalogVariant {
  id: string;
  sku?: string;
  colorName: string;
  editionLabel: string;
  colorHex: string;
  leatherFinish: "Textured Calfskin" | "Smooth Calfskin" | "Full-Grain Grained";
  image: string;
  galleryImages: string[];
  stockQty?: number;
  lowStockThreshold?: number;
  inStock: boolean;
  shippingNote: string;
}

export interface LiveCatalogProduct extends Omit<BagProduct, "variants"> {
  id?: number;
  brandLine?: string;
  qualityGrade?: string;
  variants: LiveCatalogVariant[];
}

const DEFAULT_LIVE_SETTINGS: LiveSiteSettings = {
  announcement_text:
    "Cash on Delivery across Bangladesh — Inside Dhaka 60 ৳ • Sub Dhaka 70 ৳ • Outside Dhaka 120 ৳",
  hero_eyebrow: "Millonlook Atelier — Capsule 2026",
  hero_title: "The Atelier in Motion",
  hero_subtitle:
    "Sculpted full-grain calfskin silhouettes crafted for effortless everyday elegance — Fashion • Style • You.",
  hero_image: "/images/hero-editorial.jpg",
  fee_inside_dhaka: 60,
  fee_sub_dhaka: 70,
  fee_outside_dhaka: 120,
  bkash_merchant_number: "01700-000000",
  contact_phone: "+880 1700-000000",
  whatsapp_number: "8801700000000",
  contact_email: "concierge@millonlook.com",
  store_address: "Banani, Road 11, Dhaka 1213, Bangladesh",
  facebook_url: "",
  instagram_url: "",
  meta_pixel_id: "",
  ga_measurement_id: "",
};

interface StoreContextType {
  cart: CartItem[];
  wishlist: WishlistItem[];
  catalogProducts: LiveCatalogProduct[];
  siteSettings: LiveSiteSettings;
  refreshCatalog: () => Promise<void>;
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  cartCount: number;
  cartSubtotal: number;
  openCart: () => void;
  closeCart: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addToCart: (
    item: Omit<CartItem, "quantity">,
    qty?: number,
    openDrawer?: boolean
  ) => void;
  updateQuantity: (variantId: string, delta: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (item: WishlistItem) => void;
  isWishlisted: (productSlug: string) => boolean;
}

const StoreContext = createContext<StoreContextType | null>(null);

const CART_STORAGE_KEY = "millonlook_cart_bd_v2";
const WISHLIST_STORAGE_KEY = "millonlook_wishlist_bd_v2";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [catalogProducts, setCatalogProducts] =
    useState<LiveCatalogProduct[]>(PRODUCTS);
  const [siteSettings, setSiteSettings] = useState<LiveSiteSettings>(
    DEFAULT_LIVE_SETTINGS
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        products?: LiveCatalogProduct[];
        settings?: Partial<LiveSiteSettings>;
      };
      if (data.products && Array.isArray(data.products)) {
        setCatalogProducts(data.products);
      }
      if (data.settings) {
        setSiteSettings((prev) => ({ ...prev, ...data.settings }));
      }
    } catch {
      // Retain default static catalog on transient offline state
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (savedCart) setCart(JSON.parse(savedCart));
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      } catch {
        // Ignore storage read errors in restricted environments
      } finally {
        setHydrated(true);
      }
      void refreshCatalog();
    }, 0);
    return () => clearTimeout(id);
  }, [refreshCatalog]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage write errors
    }
  }, [wishlist, hydrated]);

  const addToCart = (
    item: Omit<CartItem, "quantity">,
    qty = 1,
    openDrawer = true
  ) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.variantId === item.variantId);
      if (existing) {
        return prev.map((c) =>
          c.variantId === item.variantId
            ? { ...c, quantity: c.quantity + qty }
            : c
        );
      }
      return [...prev, { ...item, quantity: qty }];
    });
    if (openDrawer) {
      setIsCartOpen(true);
    }
    if (typeof window !== "undefined") {
      window.fbq?.("track", "AddToCart", {
        content_name: item.name,
        content_ids: [item.variantId],
        content_type: "product",
        value: item.price * qty,
        currency: "BDT",
      });
      window.gtag?.("event", "add_to_cart", {
        currency: "BDT",
        value: item.price * qty,
        items: [
          {
            item_id: item.variantId,
            item_name: item.name,
            item_variant: item.editionLabel,
            price: item.price,
            quantity: qty,
          },
        ],
      });
    }
  };

  const updateQuantity = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((item) => item.variantId !== variantId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (item: WishlistItem) => {
    setWishlist((prev) => {
      const exists = prev.some((w) => w.productSlug === item.productSlug);
      if (exists) {
        return prev.filter((w) => w.productSlug !== item.productSlug);
      }
      return [...prev, item];
    });
  };

  const isWishlisted = (productSlug: string) =>
    wishlist.some((w) => w.productSlug === productSlug);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        catalogProducts,
        siteSettings,
        refreshCatalog,
        isCartOpen,
        isWishlistOpen,
        isSearchOpen,
        cartCount,
        cartSubtotal,
        openCart: () => {
          setIsWishlistOpen(false);
          setIsSearchOpen(false);
          setIsCartOpen(true);
        },
        closeCart: () => setIsCartOpen(false),
        openWishlist: () => {
          setIsCartOpen(false);
          setIsSearchOpen(false);
          setIsWishlistOpen(true);
        },
        closeWishlist: () => setIsWishlistOpen(false),
        openSearch: () => {
          setIsCartOpen(false);
          setIsWishlistOpen(false);
          setIsSearchOpen(true);
        },
        closeSearch: () => setIsSearchOpen(false),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
