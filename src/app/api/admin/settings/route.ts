import { NextRequest, NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { getDb, getSiteSettings } from "@/lib/db";
import {
  ALLOWED_STEADFAST_BASE_URLS,
  getClientIp,
  isMaskedValue,
  logSecurityAudit,
  maskSecret,
} from "@/lib/security";

const STOREFRONT_KEYS = [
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

const COURIER_SECRET_KEYS = [
  "steadfast_api_key",
  "steadfast_secret_key",
  "steadfast_base_url",
  "steadfast_sandbox_mode",
];

function serializeSafeSettings(isOwner: boolean) {
  const settings = getSiteSettings();
  return {
    ...settings,
    steadfast_api_key: isOwner ? maskSecret(settings.steadfast_api_key) : "",
    steadfast_secret_key: isOwner
      ? maskSecret(settings.steadfast_secret_key)
      : "",
    steadfast_has_keys: Boolean(
      settings.steadfast_api_key.trim() && settings.steadfast_secret_key.trim()
    ),
  };
}

export async function GET() {
  const { staff, error } = await requireStaff("settings");
  if (error) return error;

  return NextResponse.json({
    settings: serializeSafeSettings(staff.role === "owner"),
  });
}

export async function PATCH(req: NextRequest) {
  const { staff, error } = await requireStaff("settings", req);
  if (error) return error;

  try {
    const body = (await req.json()) as Record<string, string>;
    const db = getDb();
    const now = new Date().toISOString();
    const upsert = db.prepare(`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `);

    for (const key of STOREFRONT_KEYS) {
      if (body[key] !== undefined) {
        const val = String(body[key]).trim();
        if (
          key === "hero_image" &&
          val &&
          !val.startsWith("/") &&
          !val.startsWith("https://")
        ) {
          return NextResponse.json(
            { error: "Hero image URL must start with / or https://." },
            { status: 400 }
          );
        }
        if (
          (key === "facebook_url" || key === "instagram_url") &&
          val &&
          !val.startsWith("https://")
        ) {
          return NextResponse.json(
            { error: `${key} must be a valid https:// URL.` },
            { status: 400 }
          );
        }
        if (key === "meta_pixel_id" && val && !/^\d{8,24}$/.test(val)) {
          return NextResponse.json(
            { error: "Meta Pixel ID must contain only 8–24 digits." },
            { status: 400 }
          );
        }
        if (
          key === "ga_measurement_id" &&
          val &&
          !/^(G|GT|AW)-[A-Z0-9]{4,20}$/i.test(val)
        ) {
          return NextResponse.json(
            {
              error:
                "Google Analytics ID must look like G-XXXXXXXXXX.",
            },
            { status: 400 }
          );
        }
        upsert.run(key, val, now);
      }
    }

    const attemptedCourierUpdate = COURIER_SECRET_KEYS.some(
      (k) => body[k] !== undefined
    );

    if (attemptedCourierUpdate) {
      if (staff.role !== "owner") {
        return NextResponse.json(
          { error: "Only the Owner can view or modify Steadfast courier keys." },
          { status: 403 }
        );
      }

      if (body.steadfast_base_url !== undefined) {
        const cleanUrl = String(body.steadfast_base_url)
          .trim()
          .replace(/\/+$/, "");
        if (!ALLOWED_STEADFAST_BASE_URLS.includes(cleanUrl)) {
          return NextResponse.json(
            {
              error: `Steadfast Base URL must match allowlisted Packzy endpoint (${ALLOWED_STEADFAST_BASE_URLS.join(
                ", "
              )}).`,
            },
            { status: 400 }
          );
        }
        upsert.run("steadfast_base_url", cleanUrl, now);
      }

      if (body.steadfast_sandbox_mode !== undefined) {
        upsert.run(
          "steadfast_sandbox_mode",
          body.steadfast_sandbox_mode === "1" ? "1" : "0",
          now
        );
      }

      for (const secretKey of ["steadfast_api_key", "steadfast_secret_key"]) {
        if (body[secretKey] !== undefined) {
          const val = String(body[secretKey]).trim();
          // Skip overwriting existing key when UI sends masked placeholder back
          if (!isMaskedValue(val)) {
            upsert.run(secretKey, val, now);
          }
        }
      }

      logSecurityAudit({
        actorId: staff.id,
        actorEmail: staff.email,
        action: "steadfast_settings_updated",
        ip: getClientIp(req),
      });
    }

    return NextResponse.json({
      settings: serializeSafeSettings(staff.role === "owner"),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save settings" },
      { status: 400 }
    );
  }
}
