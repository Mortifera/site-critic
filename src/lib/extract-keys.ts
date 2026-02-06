import { NextRequest } from "next/server";

export interface ClientKeys {
  urlboxSecret?: string;
  geminiApiKey?: string;
}

export function extractClientKeys(request: NextRequest): ClientKeys {
  const urlboxSecret = request.headers.get("x-urlbox-secret") || undefined;
  const geminiApiKey = request.headers.get("x-gemini-api-key") || undefined;
  return { urlboxSecret, geminiApiKey };
}
