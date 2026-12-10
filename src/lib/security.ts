import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const ALLOWED_STEADFAST_BASE_URLS = [
  "https://portal.packzy.com/api/v1",
];

export function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

export function verifySameOrigin(req: NextRequest): NextResponse | null {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const host = req.headers.get("host");

  // Allow server-to-server CLI/curl calls only if neither Origin nor Referer is sent;
  // when a browser sends Origin or Referer, strictly enforce host match.
  const sourceHeader = origin || referer;
  if (!sourceHeader) {
    return null;
  }

  try {
    const sourceUrl = new URL(sourceHeader);
    const allowedHosts = new Set<string>();
    if (host) allowedHosts.add(host.toLowerCase());
    if (process.env.NEXT_PUBLIC_SITE_URL) {
      try {
        allowedHosts.add(
          new URL(process.env.NEXT_PUBLIC_SITE_URL).host.toLowerCase()
        );
      } catch {
        // ignore invalid env
      }
    }

    if (!allowedHosts.has(sourceUrl.host.toLowerCase())) {
      return NextResponse.json(
        { error: "Cross-origin request rejected." },
        { status: 403 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 }
    );
  }

  return null;
}

export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const db = getDb();
  const now = Date.now();

  // Periodic cleanup of expired buckets
  if (Math.random() < 0.05) {
    db.prepare("DELETE FROM rate_limits WHERE reset_at < ?").run(now);
  }

  const row = db
    .prepare("SELECT hits, reset_at FROM rate_limits WHERE bucket_key = ?")
    .get(bucketKey) as { hits: number; reset_at: number } | undefined;

  if (!row || row.reset_at <= now) {
    const nextReset = now + windowMs;
    db.prepare(
      `INSERT INTO rate_limits (bucket_key, hits, reset_at)
       VALUES (?, 1, ?)
       ON CONFLICT(bucket_key) DO UPDATE SET hits = 1, reset_at = excluded.reset_at`
    ).run(bucketKey, nextReset);
    return { allowed: true, retryAfterSec: 0 };
  }

  if (row.hits >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((row.reset_at - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  db.prepare(
    "UPDATE rate_limits SET hits = hits + 1 WHERE bucket_key = ?"
  ).run(bucketKey);

  return { allowed: true, retryAfterSec: 0 };
}

export function resetRateLimit(bucketKey: string) {
  const db = getDb();
  db.prepare("DELETE FROM rate_limits WHERE bucket_key = ?").run(bucketKey);
}

export function logSecurityAudit(entry: {
  actorId?: number | null;
  actorEmail: string;
  action: string;
  target?: string;
  ip?: string;
  detail?: string;
}) {
  try {
    const db = getDb();
    db.prepare(
      `INSERT INTO audit_logs (actor_id, actor_email, action, target, ip, detail, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      entry.actorId ?? null,
      entry.actorEmail,
      entry.action,
      entry.target || "",
      entry.ip || "",
      entry.detail || "",
      new Date().toISOString()
    );
  } catch {
    // Never break request flow on audit logging failure
  }
}

export function maskSecret(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.length <= 4) return "••••";
  return `${"•".repeat(Math.min(12, trimmed.length - 4))}${trimmed.slice(-4)}`;
}

export function isMaskedValue(value: string): boolean {
  return value.includes("•");
}

export function validateImageMagicBytes(
  buf: Buffer
): { valid: boolean; ext: ".jpg" | ".png" | ".webp" | ".avif" | null } {
  if (buf.length < 12) return { valid: false, ext: null };

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { valid: true, ext: ".jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { valid: true, ext: ".png" };
  }

  // WebP: RIFF .... WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { valid: true, ext: ".webp" };
  }

  // AVIF: .... ftyp avif / avis
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis" || brand === "mif1") {
      return { valid: true, ext: ".avif" };
    }
  }

  return { valid: false, ext: null };
}
