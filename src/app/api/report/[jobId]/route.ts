import { NextRequest, NextResponse } from "next/server";
import { getJob } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params;
  const job = getJob(jobId);

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: job.id,
    url: job.url,
    device: job.device,
    depth: job.depth,
    status: job.status,
    videoUrl: job.video_url,
    analysis: job.analysis ? JSON.parse(job.analysis) : null,
    error: job.error,
    createdAt: job.created_at,
  });
}
