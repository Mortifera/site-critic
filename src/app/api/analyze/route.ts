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

    createJob(jobId, url, device, depth);
    updateJobStatus(jobId, "recording");

    // Fire-and-forget: render video then analyze
    processJob(jobId, url, device);

    return NextResponse.json({ jobId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function processJob(
  jobId: string,
  url: string,
  device: "desktop" | "mobile"
) {
  try {
    const videoUrl = await render({ url, device });
    updateJobVideo(jobId, videoUrl);

    const analysis = await analyzeVideo(videoUrl);
    updateJobAnalysis(jobId, JSON.stringify(analysis));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    console.error(`Job ${jobId} failed:`, message);
    updateJobError(jobId, message);
  }
}
