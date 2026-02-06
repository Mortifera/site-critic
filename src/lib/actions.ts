"use server";

import { getJob } from "./db";
import { Job } from "./types";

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
