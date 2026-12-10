"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { formatPrice } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    cartCount,
    cartSubtotal,
    closeCart,
    updateQuantity,
    removeFromCart,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={closeCart}
      />
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl"
      >
        {/* Top Bar */}
        <div className="px-6 py-5 border-b border-[#E7E3DD] flex items-center justify-between">
          <span className="micro-label text-[#111111]">
            Shopping Bag ({cartCount})
          </span>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="p-1 text-[#6B6B6B] hover:text-[#111111] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.4} />
          </button>
        </div>

        {/* Complimentary Shipping Progress */}
        <div className="px-6 py-2.5 bg-[#F7F5F2] border-b border-[#E7E3DD]">
          <p className="text-[10px] tracking-[0.12em] uppercase text-[#111111] text-center">
            Dhaka 60 ৳ • Sub Dhaka 70 ৳ • Outside Dhaka 120 ৳ (COD)
          </p>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-editorial text-2xl text-[#111111] mb-2">
                Your shopping bag is empty
              </p>
              <p className="text-xs text-[#6B6B6B] max-w-xs leading-relaxed mb-7">
                Discover sculpted calfskin totes, architectural crossbodies, and
                petite evening silhouettes.
              </p>
              <Link
                href="/bags"
                onClick={closeCart}
                className="bg-[#111111] text-white micro-label px-8 py-3.5 hover:bg-[#9E121D] transition-colors"
              >
                Explore Handbags
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#E7E3DD]">
              {cart.map((item) => (
                <li key={item.variantId} className="py-5 first:pt-0 flex gap-4">
                  <Link
                    href={`/bags/${item.productSlug}?variant=${item.variantId}`}
                    onClick={closeCart}
                    className="w-24 h-28 bg-[#F7F5F2] shrink-0 overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/bags/${item.productSlug}?variant=${item.variantId}`}
                          onClick={closeCart}
                          className="text-xs tracking-[0.12em] uppercase text-[#111111] font-medium hover:text-[#9E121D]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[10px] tracking-[0.09em] uppercase text-[#6B6B6B] mt-0.5">
                          {item.editionLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.variantId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#6B6B6B] hover:text-[#9E121D] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.4} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <div className="inline-flex items-center border border-[#E7E3DD]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, -1)}
                          aria-label="Decrease quantity"
                          className="p-2 text-[#111111] hover:bg-[#F7F5F2] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                        <span className="px-3 text-xs text-[#111111]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, 1)}
                          aria-label="Increase quantity"
                          className="p-2 text-[#111111] hover:bg-[#F7F5F2] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                      </div>
                      <span className="text-xs text-[#111111] font-medium">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-6 py-6 border-t border-[#E7E3DD] bg-white space-y-4">
            <div className="flex items-center justify-between">
              <span className="micro-label text-[#6B6B6B]">Subtotal</span>
              <span className="text-sm font-medium text-[#111111]">
                {formatPrice(cartSubtotal)}
              </span>
            </div>
            <p className="text-[11px] text-[#6B6B6B]">
              Delivery fee (60 ৳ / 70 ৳ / 120 ৳) calculated by area at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full text-center bg-[#111111] text-white micro-label py-4 hover:bg-[#9E121D] transition-colors"
            >
              Proceed to Checkout — {formatPrice(cartSubtotal)}
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
