import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { analyzeSchema } from "@/lib/validation";
import { createJob, updateJobStatus } from "@/lib/db";
import { startRender } from "@/lib/urlbox";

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

    const baseUrl =
      process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    await startRender({
      url,
      device,
      depth,
      webhookUrl: `${baseUrl}/api/urlbox/webhook`,
      jobId,
    });

    return NextResponse.json({ jobId });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
