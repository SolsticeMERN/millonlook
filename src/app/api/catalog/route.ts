import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getAllProducts, getSiteSettings } from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const products = getAllProducts(false).map(
      ({ costPrice: _cost, ...publicFields }) => {
        void _cost;
        return publicFields;
      }
    );
    const settings = getSiteSettings();
    return NextResponse.json({
      products,
      settings: {
        announcement_text: settings.announcement_text,
        hero_eyebrow: settings.hero_eyebrow,
        hero_title: settings.hero_title,
        hero_subtitle: settings.hero_subtitle,
        hero_image: settings.hero_image,
        fee_inside_dhaka: Number(settings.fee_inside_dhaka || 60),
        fee_sub_dhaka: Number(settings.fee_sub_dhaka || 70),
        fee_outside_dhaka: Number(settings.fee_outside_dhaka || 120),
        bkash_merchant_number: settings.bkash_merchant_number,
        contact_phone: settings.contact_phone,
        whatsapp_number: settings.whatsapp_number,
        contact_email: settings.contact_email,
        store_address: settings.store_address,
        facebook_url: settings.facebook_url,
        instagram_url: settings.instagram_url,
        meta_pixel_id: settings.meta_pixel_id,
        ga_measurement_id: settings.ga_measurement_id,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load catalog" },
      { status: 500 }
    );
  }
}
