import crypto from "crypto";
import { Device, Depth } from "./types";

const URLBOX_API_URL = "https://api.urlbox.io/v1/render";

interface UrlboxRenderOptions {
  url: string;
  device: Device;
  depth: Depth;
  webhookUrl: string;
  jobId: string;
}

export async function startRender(options: UrlboxRenderOptions): Promise<void> {
  const secret = process.env.URLBOX_SECRET;
  if (!secret) throw new Error("URLBOX_SECRET not configured");

  const width = options.device === "mobile" ? 390 : 1440;
  const height = options.device === "mobile" ? 844 : 900;

  const body = {
    url: options.url,
    format: "mp4",
    width,
    height,
    video_scroll: true,
    wait_until: "mostrequestsfinished",
    hide_cookie_banners: true,
    click_accept: true,
    press_escape: true,
    webhook_url: options.webhookUrl,
    metadata: options.jobId,
  };

  const response = await fetch(URLBOX_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Urlbox render failed: ${response.status} ${text}`);
  }
}

export function verifyWebhookSignature(
  payload: string,
  signature: string
): boolean {
  const webhookSecret = process.env.URLBOX_WEBHOOK_SECRET;
  if (!webhookSecret) return false;

  // Urlbox signature format: t={timestamp},sha256={hash}
  const parts = signature.split(",");
  const timestampPart = parts.find((p) => p.startsWith("t="));
  const hashPart = parts.find((p) => p.startsWith("sha256="));

  if (!timestampPart || !hashPart) return false;

  const timestamp = timestampPart.replace("t=", "");
  const receivedHash = hashPart.replace("sha256=", "");

  const signedPayload = `${timestamp}.${payload}`;
  const expectedHash = crypto
    .createHmac("sha256", webhookSecret)
    .update(signedPayload)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(receivedHash),
    Buffer.from(expectedHash)
  );
}
