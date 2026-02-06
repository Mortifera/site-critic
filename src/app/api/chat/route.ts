import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getJob } from "@/lib/db";
import { chatWithGemini } from "@/lib/chat";
import { AnalysisResult } from "@/lib/types";
import { extractClientKeys } from "@/lib/extract-keys";

const chatSchema = z.object({
  jobId: z.string().uuid(),
  mode: z.enum(["video", "analysis"]),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(10000),
      })
    )
    .min(1)
    .max(50),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = chatSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { jobId, mode, messages } = parsed.data;
    const { geminiApiKey } = extractClientKeys(request);

    const job = getJob(jobId);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.status !== "complete" || !job.video_url || !job.analysis) {
      return NextResponse.json(
        { error: "Job is not complete" },
        { status: 400 }
      );
    }

    const analysis: AnalysisResult = JSON.parse(job.analysis);

    const responseText = await chatWithGemini(
      job.video_url,
      mode,
      messages,
      analysis,
      job.url,
      job.device,
      geminiApiKey
    );

    return NextResponse.json({ message: responseText });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    console.error("Chat error:", message);
    return NextResponse.json(
      { error: "Failed to generate response" },
      { status: 500 }
    );
  }
}
