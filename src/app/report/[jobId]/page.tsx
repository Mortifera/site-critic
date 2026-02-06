"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { VideoPlayer } from "@/components/video-player";
import { Scorecard } from "@/components/scorecard";
import { AboveTheFold } from "@/components/above-the-fold";
import { TimelineList } from "@/components/timeline-list";
import { MotionAudit } from "@/components/motion-audit";
import { RecommendationCard } from "@/components/recommendation-card";
import { QuickWins } from "@/components/quick-wins";
import { EmptyState } from "@/components/empty-state";
import { AnalysisResult } from "@/lib/types";

interface ReportData {
  id: string;
  url: string;
  device: string;
  depth: string;
  status: string;
  videoUrl: string | null;
  analysis: AnalysisResult | null;
  error: string | null;
  createdAt: string;
}

export default function ReportPage() {
  const params = useParams();
  const jobId = params.jobId as string;
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchReport() {
      try {
        const res = await fetch(`/api/report/${jobId}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Report not found");
          return;
        }

        setReport(data);
      } catch {
        setError("Failed to load report");
      } finally {
        setLoading(false);
      }
    }

    fetchReport();
  }, [jobId]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-white/50">
          <svg
            className="animate-spin h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          Loading report...
        </div>
      </main>
    );
  }

  if (error || !report) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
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
          title="Report not found"
          description={error || "This report may have expired or does not exist."}
          action={{ label: "Start New Analysis", href: "/" }}
        />
      </main>
    );
  }

  if (report.status !== "complete" || !report.analysis) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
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
                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
          title="Report still processing"
          description="This analysis is not yet complete. Check back in a moment."
          action={{
            label: "View Progress",
            href: `/analyze?jobId=${jobId}`,
          }}
        />
      </main>
    );
  }

  const analysis = report.analysis;

  return (
    <main className="min-h-screen">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-white/10 px-6 py-4"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="text-lg font-bold text-white">
            Site<span className="text-[var(--primary)]">Critic</span>
          </a>
          <div className="flex items-center gap-3">
            <span className="text-sm text-white/40 font-mono truncate max-w-xs">
              {report.url}
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-white/5 text-white/40">
              {report.device}
            </span>
          </div>
        </div>
      </motion.header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl font-bold text-white mb-4">
            Design Critique
          </h1>
          <div className="flex flex-wrap gap-2">
            {analysis.summary_bullets.map((bullet, i) => (
              <span
                key={i}
                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[var(--card)] border border-white/10 text-sm text-white/70"
              >
                {bullet}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left column: video + scorecard */}
          <div className="lg:col-span-5 space-y-6">
            {report.videoUrl && (
              <VideoPlayer url={report.videoUrl} />
            )}
            <Scorecard scores={analysis.scores} />
            <AboveTheFold data={analysis.above_the_fold} />
          </div>

          {/* Right column: recommendations + timeline */}
          <div className="lg:col-span-7 space-y-8">
            {/* Top Recommendations */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h2 className="text-lg font-semibold text-white mb-4">
                Top Recommendations
              </h2>
              <div className="space-y-3">
                {analysis.top_recommendations.map((rec, i) => (
                  <RecommendationCard
                    key={i}
                    recommendation={rec}
                    index={i}
                  />
                ))}
              </div>
            </motion.div>

            {/* Quick Wins */}
            <QuickWins wins={analysis.quick_wins_60_min} />

            {/* Timeline */}
            <TimelineList notes={analysis.timeline_notes} />

            {/* Motion Audit */}
            <MotionAudit
              data={analysis.motion_audit}
              microInteractions={analysis.micro_interactions}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
