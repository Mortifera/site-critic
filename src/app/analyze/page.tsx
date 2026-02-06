"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ProgressStepper } from "@/components/progress-stepper";
import { AnalysisPreview } from "@/components/analysis-preview";
import { EmptyState } from "@/components/empty-state";
import { JobStatus } from "@/lib/types";

function AnalyzeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const jobId = searchParams.get("jobId");
  const [status, setStatus] = useState<JobStatus>("pending");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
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
      if (data.videoUrl) setVideoUrl(data.videoUrl);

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
    <div className="w-full max-w-4xl mx-auto">
      <AnimatePresence mode="wait">
        {status === "analyzing" && videoUrl ? (
          <AnalysisPreview key="preview" videoUrl={videoUrl} />
        ) : (
          <motion.div
            key="stepper"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
            className="text-center"
          >
            <div className="mb-12">
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-3">
                Analyzing your site
              </h1>
              <p className="text-[var(--muted-foreground)] text-sm">
                This typically takes 1–3 minutes
              </p>
            </div>
            <ProgressStepper status={status} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 pt-[60px]">
      <Suspense
        fallback={
          <div className="text-[var(--muted-foreground)] text-sm">
            Loading...
          </div>
        }
      >
        <AnalyzeContent />
      </Suspense>
    </main>
  );
}
