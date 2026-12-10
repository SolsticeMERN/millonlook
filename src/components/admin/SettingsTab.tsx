"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Globe, Lock, Phone, Save, Truck, Upload } from "lucide-react";

interface SettingsTabProps {
  initialSettings: Record<string, string>;
  isOwner: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

const STOREFRONT_FIELD_KEYS = [
  "announcement_text",
  "hero_eyebrow",
  "hero_title",
  "hero_subtitle",
  "hero_image",
  "fee_inside_dhaka",
  "fee_sub_dhaka",
  "fee_outside_dhaka",
  "bkash_merchant_number",
  "contact_phone",
  "whatsapp_number",
  "contact_email",
  "store_address",
  "facebook_url",
  "instagram_url",
  "meta_pixel_id",
  "ga_measurement_id",
];

const COURIER_FIELD_KEYS = [
  "steadfast_api_key",
  "steadfast_secret_key",
  "steadfast_base_url",
  "steadfast_sandbox_mode",
];

export function SettingsTab({
  initialSettings,
  isOwner,
  onRefresh,
  onNotify,
}: SettingsTabProps) {
  const [form, setForm] = useState<Record<string, string>>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setForm(initialSettings), 0);
    return () => clearTimeout(id);
  }, [initialSettings]);

  const updateField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleHeroUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingHero(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Upload failed", true);
        return;
      }
      updateField("hero_image", data.url);
      onNotify("Hero image uploaded. Click Save All Settings Live to publish.");
    } catch {
      onNotify("Upload failed.", true);
    } finally {
      setUploadingHero(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = {};
      for (const k of STOREFRONT_FIELD_KEYS) {
        if (form[k] !== undefined) payload[k] = form[k];
      }
      if (isOwner) {
        for (const k of COURIER_FIELD_KEYS) {
          if (form[k] !== undefined) payload[k] = form[k];
        }
      }

      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || "Could not save settings.", true);
        return;
      }
      onNotify("Settings saved securely and synced live.");
      await onRefresh();
    } catch {
      onNotify("Failed to save settings.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      {/* Storefront CMS */}
      <div className="bg-white border border-[#E7E3DD] p-6 space-y-5 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E7E3DD]">
          <Globe className="w-4 h-4 text-[#9E121D]" />
          <h3 className="micro-label text-[#111111]">
            Website Banner, Hero &amp; Bangladesh Delivery Fees
          </h3>
        </div>

        <div>
          <label className="block micro-label text-[#6B6B6B] mb-1.5">
            Top Crimson Announcement Bar
          </label>
          <input
            type="text"
            value={form.announcement_text || ""}
            onChange={(e) => updateField("announcement_text", e.target.value)}
            className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Homepage Hero Eyebrow
            </label>
            <input
              type="text"
              value={form.hero_eyebrow || ""}
              onChange={(e) => updateField("hero_eyebrow", e.target.value)}
              className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Homepage Hero Headline
            </label>
            <input
              type="text"
              value={form.hero_title || ""}
              onChange={(e) => updateField("hero_title", e.target.value)}
              className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
            />
          </div>
        </div>

        <div>
          <label className="block micro-label text-[#6B6B6B] mb-1.5">
            Homepage Hero Subtitle
          </label>
          <textarea
            rows={2}
            value={form.hero_subtitle || ""}
            onChange={(e) => updateField("hero_subtitle", e.target.value)}
            className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <img
            src={form.hero_image || "/images/hero-editorial.jpg"}
            alt="Hero preview"
            className="w-32 h-20 object-cover border border-[#E7E3DD] bg-[#F7F5F2]"
          />
          <div className="flex-1">
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Hero Banner Image
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.hero_image || ""}
                onChange={(e) => updateField("hero_image", e.target.value)}
                className="flex-1 border border-[#E7E3DD] px-3 py-2"
              />
              <label className="border border-[#111111] px-4 py-2 micro-label inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#111111] hover:text-white transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingHero ? "Uploading..." : "Upload Banner"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => handleHeroUpload(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-3 border-t border-[#E7E3DD]">
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Inside Dhaka (৳)
            </label>
            <input
              type="number"
              value={form.fee_inside_dhaka || "60"}
              onChange={(e) => updateField("fee_inside_dhaka", e.target.value)}
              className="w-full border border-[#E7E3DD] px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Sub Dhaka (৳)
            </label>
            <input
              type="number"
              value={form.fee_sub_dhaka || "70"}
              onChange={(e) => updateField("fee_sub_dhaka", e.target.value)}
              className="w-full border border-[#E7E3DD] px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Outside Dhaka (৳)
            </label>
            <input
              type="number"
              value={form.fee_outside_dhaka || "120"}
              onChange={(e) => updateField("fee_outside_dhaka", e.target.value)}
              className="w-full border border-[#E7E3DD] px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              bKash / Nagad Number
            </label>
            <input
              type="text"
              value={form.bkash_merchant_number || ""}
              onChange={(e) =>
                updateField("bkash_merchant_number", e.target.value)
              }
              className="w-full border border-[#E7E3DD] px-3 py-2.5"
            />
          </div>
        </div>
      </div>

      {/* Contact Info & Social Links (Footer) */}
      <div className="bg-white border border-[#E7E3DD] p-6 space-y-5 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E7E3DD]">
          <Phone className="w-4 h-4 text-[#9E121D]" />
          <h3 className="micro-label text-[#111111]">
            Contact Details, Address &amp; Social Links (Shown on Footer)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Hotline Phone
            </label>
            <input
              type="text"
              value={form.contact_phone || ""}
              onChange={(e) => updateField("contact_phone", e.target.value)}
              placeholder="+880 1700-000000"
              className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              WhatsApp Number (Country Code)
            </label>
            <input
              type="text"
              value={form.whatsapp_number || ""}
              onChange={(e) => updateField("whatsapp_number", e.target.value)}
              placeholder="8801700000000"
              className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Concierge Email
            </label>
            <input
              type="email"
              value={form.contact_email || ""}
              onChange={(e) => updateField("contact_email", e.target.value)}
              placeholder="concierge@millonlook.com"
              className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
            />
          </div>
        </div>

        <div>
          <label className="block micro-label text-[#6B6B6B] mb-1.5">
            Atelier / Store Address
          </label>
          <input
            type="text"
            value={form.store_address || ""}
            onChange={(e) => updateField("store_address", e.target.value)}
            placeholder="Banani, Road 11, Dhaka 1213, Bangladesh"
            className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Facebook Page URL
            </label>
            <input
              type="url"
              value={form.facebook_url || ""}
              onChange={(e) => updateField("facebook_url", e.target.value)}
              placeholder="https://facebook.com/millonlook"
              className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Instagram Profile URL
            </label>
            <input
              type="url"
              value={form.instagram_url || ""}
              onChange={(e) => updateField("instagram_url", e.target.value)}
              placeholder="https://instagram.com/millonlook"
              className="w-full border border-[#E7E3DD] px-3.5 py-2.5"
            />
          </div>
        </div>
      </div>

      {/* Marketing & Analytics Pixels */}
      <div className="bg-white border border-[#E7E3DD] p-6 space-y-5 text-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E7E3DD]">
          <BarChart3 className="w-4 h-4 text-[#9E121D]" />
          <h3 className="micro-label text-[#111111]">
            Marketing Pixels &amp; Ad Tracking (Facebook / Google)
          </h3>
        </div>

        <p className="text-xs text-[#6B6B6B] leading-relaxed">
          Paste your Pixel / Measurement IDs below to automatically track PageView, AddToCart, and COD Purchase events across the storefront without editing code. Leave blank to disable.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Meta (Facebook) Pixel ID
            </label>
            <input
              type="text"
              value={form.meta_pixel_id || ""}
              onChange={(e) => updateField("meta_pixel_id", e.target.value)}
              placeholder="e.g. 123456789012345"
              className="w-full border border-[#E7E3DD] px-3.5 py-2.5 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block micro-label text-[#6B6B6B] mb-1.5">
              Google Analytics 4 Measurement ID
            </label>
            <input
              type="text"
              value={form.ga_measurement_id || ""}
              onChange={(e) => updateField("ga_measurement_id", e.target.value)}
              placeholder="e.g. G-XXXXXXXXXX"
              className="w-full border border-[#E7E3DD] px-3.5 py-2.5 font-mono text-xs"
            />
          </div>
        </div>
      </div>

      {/* Steadfast Courier API Integration (Owner-Only) */}
      <div className="bg-white border border-[#E7E3DD] p-6 space-y-5 text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DD]">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#9E121D]" />
            <h3 className="micro-label text-[#111111]">
              Steadfast Courier API Credentials (Packzy v1)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#9E121D]">
            <Lock className="w-3 h-3" /> Owner Only
          </span>
        </div>

        {!isOwner ? (
          <p className="text-xs text-[#6B6B6B] bg-[#F7F5F2] border border-[#E7E3DD] p-4">
            Steadfast API keys are masked and restricted strictly to the Store Owner for security.
          </p>
        ) : (
          <>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              Saved API keys are masked when displayed. Leave masked values (`••••`) untouched unless replacing with a new key.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1.5">
                  Steadfast Api-Key
                </label>
                <input
                  type="text"
                  value={form.steadfast_api_key || ""}
                  onChange={(e) => updateField("steadfast_api_key", e.target.value)}
                  placeholder="Paste Steadfast API Key"
                  className="w-full border border-[#E7E3DD] px-3.5 py-2.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1.5">
                  Steadfast Secret-Key
                </label>
                <input
                  type="password"
                  value={form.steadfast_secret_key || ""}
                  onChange={(e) =>
                    updateField("steadfast_secret_key", e.target.value)
                  }
                  placeholder="Paste Steadfast Secret Key"
                  className="w-full border border-[#E7E3DD] px-3.5 py-2.5 font-mono text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block micro-label text-[#6B6B6B] mb-1.5">
                  Steadfast Endpoint (Allowlisted)
                </label>
                <input
                  type="text"
                  readOnly
                  value="https://portal.packzy.com/api/v1"
                  className="w-full border border-[#E7E3DD] bg-[#F7F5F2] text-[#6B6B6B] px-3.5 py-2.5 font-mono text-xs"
                />
              </div>
              <div className="pt-4">
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.steadfast_sandbox_mode === "1"}
                    onChange={(e) =>
                      updateField(
                        "steadfast_sandbox_mode",
                        e.target.checked ? "1" : "0"
                      )
                    }
                    className="accent-[#9E121D]"
                  />
                  <span className="text-xs font-medium text-[#111111]">
                    Enable Sandbox Mode (Simulate 1-click transfers locally)
                  </span>
                </label>
              </div>
            </div>
          </>
        )}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="bg-[#111111] text-white micro-label px-8 py-4 hover:bg-[#9E121D] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? "Saving Settings..." : "Save All Settings Live"}</span>
      </button>
    </form>
  );
}
