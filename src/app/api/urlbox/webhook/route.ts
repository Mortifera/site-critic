import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/urlbox";
import { updateJobVideo, updateJobAnalysis, updateJobError } from "@/lib/db";
import { analyzeVideo } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-urlbox-signature");

    // Verify webhook signature if secret is configured
    if (process.env.URLBOX_WEBHOOK_SECRET) {
      if (!signature || !verifyWebhookSignature(rawBody, signature)) {
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 401 }
        );
      }
    }

    const body = JSON.parse(rawBody);
    const jobId = body.meta?.metadata || body.metadata;
    const renderUrl = body.renderUrl || body.result?.renderUrl;
    const event = body.event;

    if (!jobId) {
      return NextResponse.json(
        { error: "Missing job ID in metadata" },
        { status: 400 }
      );
    }

    // Handle render failure
    if (event === "render.failed" || body.error) {
      updateJobError(jobId, body.error || "Render failed");
      return NextResponse.json({ received: true });
    }

    if (!renderUrl) {
      return NextResponse.json(
        { error: "Missing renderUrl" },
        { status: 400 }
      );
    }

    // Update job with video URL
    updateJobVideo(jobId, renderUrl);

    // Trigger Gemini analysis (async - don't await in webhook response)
    analyzeVideoInBackground(jobId, renderUrl);

    return NextResponse.json({ received: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    console.error("Webhook error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function analyzeVideoInBackground(
  jobId: string,
  videoUrl: string
): Promise<void> {
  try {
    const analysis = await analyzeVideo(videoUrl);
    updateJobAnalysis(jobId, JSON.stringify(analysis));
  } catch (e) {
    const message = e instanceof Error ? e.message : "Analysis failed";
    console.error("Analysis error:", message);
    updateJobError(jobId, message);
  }
}
