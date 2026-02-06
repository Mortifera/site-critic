"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ProgressStepper } from "@/components/progress-stepper";
import { EmptyState } from "@/components/empty-state";
import { JobStatus } from "@/lib/types";

function AnalyzeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const jobId = searchParams.get("jobId");
  const [status, setStatus] = useState<JobStatus>("pending");
  const [error, setError] = useState<string | null>(null);

  const pollStatus = useCallback(async () => {
    if (!jobId) return;

    try {
      const res = await fetch(`/api/report/${jobId}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Job not found");
        return;
      }

      setStatus(data.status);

      if (data.status === "complete") {
        toast.success("Report ready!");
        router.push(`/report/${jobId}`);
        return;
      }

      if (data.status === "failed") {
        setError(data.error || "Analysis failed");
        toast.error("Analysis failed");
        return;
      }
    } catch {
      // Silently retry on network errors
    }
  }, [jobId, router]);

  useEffect(() => {
    if (!jobId) return;

    pollStatus();
    const interval = setInterval(pollStatus, 3000);
    return () => clearInterval(interval);
  }, [jobId, pollStatus]);

  if (!jobId) {
    return (
      <EmptyState
        icon={
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
        }
        title="No analysis in progress"
        description="Submit a URL from the home page to start a new analysis."
        action={{ label: "Go to Home", href: "/" }}
      />
    );
  }

  if (error) {
    return (
      <EmptyState
        icon={
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
        }
        title="Analysis failed"
        description={error}
        action={{ label: "Try Again", href: "/" }}
      />
    );
  }

  return (
    <div className="text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <h1 className="text-3xl font-bold text-white mb-2">
          Analyzing your site
        </h1>
        <p className="text-white/50 text-sm">
          This typically takes 1–3 minutes
        </p>
      </motion.div>
      <ProgressStepper status={status} />
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <Suspense
        fallback={
          <div className="text-white/50 text-sm">Loading...</div>
        }
      >
        <AnalyzeContent />
      </Suspense>
    </main>
  );
}
