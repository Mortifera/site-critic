"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { VideoPlayer } from "@/components/video-player";
import { Scorecard } from "@/components/scorecard";
import { AboveTheFold } from "@/components/above-the-fold";
import { TimelineList } from "@/components/timeline-list";
import { MotionAudit } from "@/components/motion-audit";
import { RecommendationCard } from "@/components/recommendation-card";
import { QuickWins } from "@/components/quick-wins";
import { EmptyState } from "@/components/empty-state";
import { ReportErrorBoundary } from "@/components/report-error-boundary";
import { ChatModal } from "@/components/chat-modal";
import { AnalysisResult, ChatMode, ChatMessage } from "@/lib/types";

const easeOutQuart = [0.25, 1, 0.5, 1] as const;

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
  const [chatMode, setChatMode] = useState<ChatMode | null>(null);
  const [videoMessages, setVideoMessages] = useState<ChatMessage[]>([]);
  const [analysisMessages, setAnalysisMessages] = useState<ChatMessage[]>([]);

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
      <main className="min-h-screen flex items-center justify-center pt-[60px]">
        <div className="flex items-center gap-3 text-[var(--muted-foreground)]">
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
      <main className="min-h-screen flex items-center justify-center px-4 pt-[60px]">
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
          description={
            error || "This report may have expired or does not exist."
          }
          action={{ label: "Start New Analysis", href: "/" }}
        />
      </main>
    );
  }

  if (report.status !== "complete" || !report.analysis) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4 pt-[60px]">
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
    <main className="min-h-screen pt-[60px]">
      {/* Report sub-header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: easeOutQuart }}
        className="border-b border-[var(--border)] px-6 py-4"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="font-serif text-xl font-bold text-[var(--foreground)]">
            Design Critique
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[var(--muted-foreground)] font-mono truncate max-w-xs hidden sm:inline">
              {report.url}
            </span>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-[var(--foreground)]/5 text-[var(--muted-foreground)]">
              {report.device}
            </span>
            {report.videoUrl && (
              <>
                <button
                  onClick={() => setChatMode("video")}
                  className="px-3 py-1.5 rounded-lg border border-[var(--foreground)]/15 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground)]/70 hover:border-[var(--foreground)]/30 hover:text-[var(--foreground)] transition-all duration-300 flex items-center gap-1.5"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="23 7 16 12 23 17 23 7" />
                    <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                  </svg>
                  Chat With Video
                </button>
                <button
                  onClick={() => setChatMode("analysis")}
                  className="px-3 py-1.5 rounded-lg border border-[var(--foreground)]/15 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground)]/70 hover:border-[var(--foreground)]/30 hover:text-[var(--foreground)] transition-all duration-300 flex items-center gap-1.5"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  Chat With Analysis
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>

      <ReportErrorBoundary jobId={jobId}>
        <div className="max-w-7xl mx-auto px-6 py-10">
          {/* Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easeOutQuart }}
            className="mb-10"
          >
            <div className="flex flex-wrap gap-2">
              {analysis.summary_bullets.map((bullet, i) => (
                <span
                  key={i}
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-[var(--card)] border border-[var(--border)] text-sm text-[var(--foreground)]/70"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.03)" }}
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
              {report.videoUrl && <VideoPlayer url={report.videoUrl} />}
              <Scorecard scores={analysis.scores} />
              <AboveTheFold data={analysis.above_the_fold} />
            </div>

            {/* Right column: recommendations + timeline */}
            <div className="lg:col-span-7 space-y-10">
              {/* Top Recommendations */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, ease: easeOutQuart }}
              >
                <h2 className="font-serif text-xl font-semibold text-[var(--foreground)] mb-5">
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
      </ReportErrorBoundary>

      <AnimatePresence>
        {chatMode && (
          <ChatModal
            isOpen={!!chatMode}
            onClose={() => setChatMode(null)}
            jobId={jobId}
            mode={chatMode}
            url={report.url}
            messages={chatMode === "video" ? videoMessages : analysisMessages}
            setMessages={
              chatMode === "video" ? setVideoMessages : setAnalysisMessages
            }
          />
        )}
      </AnimatePresence>
    </main>
  );
}
