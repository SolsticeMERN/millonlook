"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { MillonlookLogo } from "@/components/MillonlookLogo";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const { siteSettings } = useStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [currency, setCurrency] = useState<"BDT ৳" | "USD $">("BDT ৳");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-white border-t border-[#E7E3DD] pt-16 pb-10 px-6 sm:px-10 lg:px-14">
      <div className="max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#E7E3DD]">
          {/* Newsletter */}
          <div className="md:col-span-5 lg:col-span-4 pr-0 lg:pr-8">
            <p className="font-editorial text-xl text-[#111111] mb-3">
              Be the first to know about new Millonlook collections, private atelier previews, and seasonal releases.
            </p>
            {subscribed ? (
              <p className="text-xs text-[#9E121D] tracking-wide py-3">
                Thank you. You are now subscribed to the Millonlook Journal.
              </p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center border-b border-[#111111] pb-2 mt-5"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 bg-transparent text-xs text-[#111111] placeholder:text-[#6B6B6B] focus:outline-none"
                />
                <button
                  type="submit"
                  className="micro-label text-[#111111] hover:text-[#9E121D] transition-colors pl-3 cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
            <p className="text-[11px] text-[#6B6B6B] mt-3 leading-relaxed">
              By subscribing, you agree to receive Millonlook editorial communications in accordance with our privacy policy.
            </p>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-7 lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <h3 className="micro-label text-[#111111] mb-4">Collections</h3>
              <ul className="space-y-2.5 text-xs text-[#6B6B6B]">
                <li>
                  <Link href="/bags" className="hover:text-[#111111] transition-colors">
                    All Handbags
                  </Link>
                </li>
                <li>
                  <Link href="/bags?category=totes" className="hover:text-[#111111] transition-colors">
                    Totes
                  </Link>
                </li>
                <li>
                  <Link href="/bags?category=crossbody" className="hover:text-[#111111] transition-colors">
                    Crossbody
                  </Link>
                </li>
                <li>
                  <Link href="/bags?category=shoulder" className="hover:text-[#111111] transition-colors">
                    Shoulder Bags
                  </Link>
                </li>
                <li>
                  <Link href="/bags?category=small-leather" className="hover:text-[#111111] transition-colors">
                    Small Leather Goods
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="micro-label text-[#111111] mb-4">The House</h3>
              <ul className="space-y-2.5 text-xs text-[#6B6B6B]">
                <li>
                  <Link href="/#craftsmanship" className="hover:text-[#111111] transition-colors">
                    Leather Craftsmanship
                  </Link>
                </li>
                <li>
                  <Link href="/#boutiques" className="hover:text-[#111111] transition-colors">
                    Flagship Boutiques
                  </Link>
                </li>
                <li>
                  <Link href="/#philosophy" className="hover:text-[#111111] transition-colors">
                    Brand Philosophy
                  </Link>
                </li>
                <li>
                  <Link href="/bags?filter=new" className="hover:text-[#111111] transition-colors">
                    Atelier Capsules
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="micro-label text-[#111111] mb-4">Client Care &amp; Contact</h3>
              <ul className="space-y-2.5 text-xs text-[#6B6B6B]">
                {siteSettings.contact_phone && (
                  <li>
                    <a
                      href={`tel:${siteSettings.contact_phone.replace(/\s+/g, "")}`}
                      className="hover:text-[#111111] transition-colors"
                    >
                      Call: {siteSettings.contact_phone}
                    </a>
                  </li>
                )}
                {siteSettings.whatsapp_number && (
                  <li>
                    <a
                      href={`https://wa.me/${siteSettings.whatsapp_number.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#9E121D] hover:text-[#111111] transition-colors"
                    >
                      WhatsApp Concierge
                    </a>
                  </li>
                )}
                {siteSettings.contact_email && (
                  <li>
                    <a
                      href={`mailto:${siteSettings.contact_email}`}
                      className="hover:text-[#111111] transition-colors break-all"
                    >
                      {siteSettings.contact_email}
                    </a>
                  </li>
                )}
                {siteSettings.store_address && (
                  <li className="leading-snug">{siteSettings.store_address}</li>
                )}
                {siteSettings.facebook_url && (
                  <li>
                    <a
                      href={siteSettings.facebook_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#111111] transition-colors"
                    >
                      Facebook Page
                    </a>
                  </li>
                )}
                {siteSettings.instagram_url && (
                  <li>
                    <a
                      href={siteSettings.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#111111] transition-colors"
                    >
                      Instagram
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="micro-label text-[#111111] mb-4">Region & Legal</h3>
              <div className="mb-3">
                <select
                  aria-label="Select currency"
                  value={currency}
                  onChange={(e) =>
                    setCurrency(e.target.value as "BDT ৳" | "USD $")
                  }
                  className="text-xs border border-[#E7E3DD] px-2.5 py-1.5 bg-white text-[#111111] focus:outline-none"
                >
                  <option value="BDT ৳">Bangladesh (BDT ৳)</option>
                  <option value="USD $">International Draft (USD $)</option>
                </select>
              </div>
              <ul className="space-y-2 text-xs text-[#6B6B6B]">
                <li>
                  <a href="#terms" className="hover:text-[#111111] transition-colors">
                    Terms of Sale
                  </a>
                </li>
                <li>
                  <a href="#privacy" className="hover:text-[#111111] transition-colors">
                    Privacy Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Brand Mark, Payments & Back to Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <MillonlookLogo tone="dark" className="h-5 w-auto" />
            <span className="text-[10px] tracking-[0.14em] uppercase text-[#6B6B6B]">
              Fashion • Style • You
            </span>
          </div>

          <div className="flex items-center gap-5 text-[10px] tracking-[0.12em] uppercase text-[#6B6B6B]">
            <span>Cash on Delivery</span>
            <span>bKash</span>
            <span>Nagad</span>
            <span>Visa / Mastercard</span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-1.5 micro-label text-[#111111] hover:text-[#9E121D] transition-colors cursor-pointer"
          >
            <span>Top</span>
            <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.4} />
          </button>
        </div>

        <p className="text-center text-[10px] tracking-[0.12em] uppercase text-[#6B6B6B] mt-8">
          © 2026 Millonlook — All Rights Reserved
        </p>
      </div>
    </footer>
  );
}
