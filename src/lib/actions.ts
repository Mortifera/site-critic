"use server";

import { v4 as uuidv4 } from "uuid";
import { analyzeSchema } from "./validation";
import { createJob, getJob } from "./db";
import { startRender } from "./urlbox";
import { Job } from "./types";

export async function createAnalysis(formData: FormData): Promise<{
  success: boolean;
  jobId?: string;
  error?: string;
}> {
  const rawUrl = formData.get("url") as string;
  const device = (formData.get("device") as string) || "desktop";
  const depth = (formData.get("depth") as string) || "quick";

  const parsed = analyzeSchema.safeParse({ url: rawUrl, device, depth });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid input",
    };
  }

  const jobId = uuidv4();
  const { url } = parsed.data;

  try {
    createJob(jobId, url, parsed.data.device, parsed.data.depth);

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    await startRender({
      url,
      device: parsed.data.device,
      depth: parsed.data.depth,
      webhookUrl: `${baseUrl}/api/urlbox/webhook`,
      jobId,
    });

    return { success: true, jobId };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return { success: false, error: message };
  }
}

export async function getJobStatus(
  jobId: string
): Promise<{
  status: Job["status"];
  error?: string | null;
} | null> {
  const job = getJob(jobId);
  if (!job) return null;
  return { status: job.status, error: job.error };
}
