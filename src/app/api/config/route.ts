import { NextResponse } from "next/server";

export async function GET() {
  const needsUrlboxSecret = !process.env.URLBOX_SECRET;
  const needsGeminiKey = !process.env.GEMINI_API_KEY;

  return NextResponse.json({
    needsKeys: needsUrlboxSecret || needsGeminiKey,
    needsUrlboxSecret,
    needsGeminiKey,
  });
}
