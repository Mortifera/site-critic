import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { analyzeSchema } from "@/lib/validation";
import {
  createJob,
  updateJobStatus,
  updateJobVideo,
  updateJobAnalysis,
  updateJobError,
} from "@/lib/db";
import { render } from "@/lib/urlbox";
import { analyzeVideo } from "@/lib/gemini";
import { extractClientKeys } from "@/lib/extract-keys";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = analyzeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const jobId = uuidv4();
    const { url, device, depth } = parsed.data;
    const { urlboxSecret, geminiApiKey } = extractClientKeys(request);

    createJob(jobId, url, device, depth);
    updateJobStatus(jobId, "recording");

    // Fire-and-forget: render video then analyze
    processJob(jobId, url, device, urlboxSecret, geminiApiKey);

    return NextResponse.json({ jobId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function processJob(
  jobId: string,
  url: string,
  device: "desktop" | "mobile",
  urlboxSecret?: string,
  geminiApiKey?: string
) {
  try {
    const videoUrl = await render({ url, device }, urlboxSecret);
    updateJobVideo(jobId, videoUrl);

    const analysis = await analyzeVideo(videoUrl, geminiApiKey);
    updateJobAnalysis(jobId, JSON.stringify(analysis));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    console.error(`Job ${jobId} failed:`, message);
    updateJobError(jobId, message);
  }
}
