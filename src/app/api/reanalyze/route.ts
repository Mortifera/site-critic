import { NextRequest, NextResponse } from "next/server";
import {
  getJob,
  updateJobStatus,
  updateJobAnalysis,
  updateJobError,
} from "@/lib/db";
import { analyzeVideo } from "@/lib/gemini";
import { extractClientKeys } from "@/lib/extract-keys";

export async function POST(request: NextRequest) {
  try {
    const { jobId } = await request.json();
    const { geminiApiKey } = extractClientKeys(request);

    if (!jobId || typeof jobId !== "string") {
      return NextResponse.json({ error: "Missing jobId" }, { status: 400 });
    }

    const job = getJob(jobId);

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (!job.video_url) {
      return NextResponse.json(
        { error: "No video available to re-analyze" },
        { status: 400 }
      );
    }

    updateJobStatus(jobId, "analyzing");

    // Fire-and-forget
    reanalyze(jobId, job.video_url, geminiApiKey);

    return NextResponse.json({ jobId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function reanalyze(jobId: string, videoUrl: string, geminiApiKey?: string) {
  try {
    const analysis = await analyzeVideo(videoUrl, geminiApiKey);
    updateJobAnalysis(jobId, JSON.stringify(analysis));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Re-analysis failed";
    console.error(`Re-analysis ${jobId} failed:`, message);
    updateJobError(jobId, message);
  }
}
