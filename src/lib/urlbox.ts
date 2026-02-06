import { Device } from "./types";

const URLBOX_API_URL = "https://api.urlbox.io/v1/render/sync";

interface UrlboxRenderOptions {
  url: string;
  device: Device;
}

export async function render(options: UrlboxRenderOptions, overrideSecret?: string): Promise<string> {
  const secret = overrideSecret || process.env.URLBOX_SECRET;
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

  const data = await response.json();
  const renderUrl: string = data.renderUrl;

  if (!renderUrl) {
    throw new Error("Urlbox returned no renderUrl");
  }

  return renderUrl;
}
