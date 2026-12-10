import { getSiteSettings } from "@/lib/db";
import { ALLOWED_STEADFAST_BASE_URLS } from "@/lib/security";

export interface SteadfastOrderPayload {
  invoice: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_address: string;
  cod_amount: number;
  note?: string;
}

export interface SteadfastConsignmentResult {
  success: boolean;
  mode: "live" | "sandbox";
  consignmentId: string;
  trackingCode: string;
  courierStatus: string;
  message: string;
  raw?: unknown;
}

export function normalizeBdPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("8801") && digits.length >= 13) {
    return `0${digits.slice(3, 13)}`;
  }
  if (digits.startsWith("1") && digits.length === 10) {
    return `0${digits}`;
  }
  return digits.slice(0, 11);
}

function getSteadfastConfig() {
  const settings = getSiteSettings();
  const apiKey = settings.steadfast_api_key.trim();
  const secretKey = settings.steadfast_secret_key.trim();
  const rawBaseUrl =
    settings.steadfast_base_url.trim().replace(/\/+$/, "") ||
    "https://portal.packzy.com/api/v1";
  const baseUrl = ALLOWED_STEADFAST_BASE_URLS.includes(rawBaseUrl)
    ? rawBaseUrl
    : "https://portal.packzy.com/api/v1";
  const sandboxMode =
    settings.steadfast_sandbox_mode === "1" || !apiKey || !secretKey;

  return { apiKey, secretKey, baseUrl, sandboxMode };
}

export async function createSteadfastParcel(
  payload: SteadfastOrderPayload
): Promise<SteadfastConsignmentResult> {
  const { apiKey, secretKey, baseUrl, sandboxMode } = getSteadfastConfig();
  const cleanPhone = normalizeBdPhone(payload.recipient_phone);

  if (sandboxMode) {
    const simulatedId = String(Math.floor(80000000 + Math.random() * 19999999));
    const trackingCode = `SF-${payload.invoice.replace(/[^A-Z0-9]/gi, "")}`;
    return {
      success: true,
      mode: "sandbox",
      consignmentId: simulatedId,
      trackingCode,
      courierStatus: "in_review",
      message:
        "Parcel queued via Steadfast Sandbox mode (enter live Api-Key & Secret-Key in Settings for live Packzy dispatch).",
      raw: {
        sandbox: true,
        invoice: payload.invoice,
        recipient_phone: cleanPhone,
        cod_amount: payload.cod_amount,
      },
    };
  }

  const res = await fetch(`${baseUrl}/create_order`, {
    method: "POST",
    headers: {
      "Api-Key": apiKey,
      "Secret-Key": secretKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      invoice: payload.invoice,
      recipient_name: payload.recipient_name,
      recipient_phone: cleanPhone,
      recipient_address: payload.recipient_address,
      cod_amount: Math.max(0, Math.round(payload.cod_amount)),
      note: payload.note || "Millonlook handbag parcel",
    }),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  const consignment = (data.consignment || {}) as Record<string, unknown>;

  if (!res.ok || !consignment.consignment_id) {
    throw new Error(
      String(
        data.message ||
          data.errors ||
          `Steadfast API error (${res.status}): failed to book parcel`
      )
    );
  }

  return {
    success: true,
    mode: "live",
    consignmentId: String(consignment.consignment_id),
    trackingCode: String(consignment.tracking_code || ""),
    courierStatus: String(consignment.status || "in_review"),
    message: String(data.message || "Consignment created in Steadfast Courier"),
    raw: data,
  };
}

export async function createSteadfastBulkParcels(
  items: SteadfastOrderPayload[]
): Promise<{
  mode: "live" | "sandbox";
  results: {
    invoice: string;
    success: boolean;
    consignmentId: string;
    trackingCode: string;
    courierStatus: string;
    message: string;
  }[];
}> {
  const { apiKey, secretKey, baseUrl, sandboxMode } = getSteadfastConfig();

  if (sandboxMode) {
    return {
      mode: "sandbox",
      results: items.map((item) => ({
        invoice: item.invoice,
        success: true,
        consignmentId: String(Math.floor(80000000 + Math.random() * 19999999)),
        trackingCode: `SF-${item.invoice.replace(/[^A-Z0-9]/gi, "")}`,
        courierStatus: "in_review",
        message: "Queued in Steadfast Sandbox",
      })),
    };
  }

  const formatted = items.map((item) => ({
    invoice: item.invoice,
    recipient_name: item.recipient_name,
    recipient_phone: normalizeBdPhone(item.recipient_phone),
    recipient_address: item.recipient_address,
    cod_amount: Math.max(0, Math.round(item.cod_amount)),
    note: item.note || "Millonlook handbag parcel",
  }));

  const res = await fetch(`${baseUrl}/create_order/bulk-order`, {
    method: "POST",
    headers: {
      "Api-Key": apiKey,
      "Secret-Key": secretKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ data: formatted }),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  const list = Array.isArray(data.data) ? (data.data as Record<string, unknown>[]) : [];

  if (!res.ok || list.length === 0) {
    throw new Error(
      String(data.message || `Steadfast Bulk API error (${res.status})`)
    );
  }

  return {
    mode: "live",
    results: list.map((entry) => ({
      invoice: String(entry.invoice || ""),
      success: String(entry.status || "").toLowerCase() !== "error" && Boolean(entry.consignment_id),
      consignmentId: String(entry.consignment_id || ""),
      trackingCode: String(entry.tracking_code || ""),
      courierStatus: entry.consignment_id ? "in_review" : "error",
      message: entry.consignment_id
        ? "Transferred to Steadfast"
        : String(entry.error || "Bulk item rejected"),
    })),
  };
}

export async function fetchSteadfastStatus(consignmentId: string): Promise<{
  mode: "live" | "sandbox";
  deliveryStatus: string;
  raw?: unknown;
}> {
  const { apiKey, secretKey, baseUrl, sandboxMode } = getSteadfastConfig();

  if (sandboxMode) {
    return {
      mode: "sandbox",
      deliveryStatus: "pending",
      raw: { sandbox: true, consignmentId, delivery_status: "pending" },
    };
  }

  const res = await fetch(`${baseUrl}/status_by_cid/${encodeURIComponent(consignmentId)}`, {
    method: "GET",
    headers: {
      "Api-Key": apiKey,
      "Secret-Key": secretKey,
      "Content-Type": "application/json",
    },
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(String(data.message || `Failed to fetch status (${res.status})`));
  }

  return {
    mode: "live",
    deliveryStatus: String(data.delivery_status || "unknown"),
    raw: data,
  };
}

export async function fetchSteadfastBalance(): Promise<{
  mode: "live" | "sandbox";
  balance: number | null;
  configured: boolean;
}> {
  const { apiKey, secretKey, baseUrl, sandboxMode } = getSteadfastConfig();

  if (sandboxMode) {
    return {
      mode: "sandbox",
      balance: null,
      configured: Boolean(apiKey && secretKey),
    };
  }

  const res = await fetch(`${baseUrl}/get_balance`, {
    method: "GET",
    headers: {
      "Api-Key": apiKey,
      "Secret-Key": secretKey,
      "Content-Type": "application/json",
    },
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new Error(String(data.message || `Balance check error (${res.status})`));
  }

  return {
    mode: "live",
    balance: typeof data.current_balance === "number" ? data.current_balance : Number(data.current_balance || 0),
    configured: true,
  };
}
