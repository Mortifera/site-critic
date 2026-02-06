"use client";

import { motion } from "framer-motion";
import { AnalysisResult } from "@/lib/types";

const SCORE_LABELS: Record<string, string> = {
  clarity_above_fold: "Clarity (Above Fold)",
  visual_polish: "Visual Polish",
  motion_system_quality: "Motion System",
  scroll_narrative: "Scroll Narrative",
  usability_affordances: "Usability",
  trust_and_credibility: "Trust & Credibility",
  accessibility_basics: "Accessibility",
  perceived_performance_smoothness: "Performance Feel",
};

function getScoreColor(score: number): string {
  if (score >= 8) return "text-[var(--score-positive)]";
  if (score >= 6) return "text-[var(--primary)]";
  if (score >= 4) return "text-[var(--score-medium)]";
  return "text-[var(--score-negative)]";
}

function getScoreBarColor(score: number): string {
  if (score >= 8) return "bg-[var(--score-positive)]";
  if (score >= 6) return "bg-[var(--primary)]";
  if (score >= 4) return "bg-[var(--score-medium)]";
  return "bg-[var(--score-negative)]";
}

interface ScorecardProps {
  scores: AnalysisResult["scores"];
}

export function Scorecard({ scores }: ScorecardProps) {
  const entries = Object.entries(scores) as [
    keyof AnalysisResult["scores"],
    { score: number; why: string },
  ][];

  const avgScore =
    entries.reduce((sum, [, v]) => sum + v.score, 0) / entries.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
      className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-6"
      style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
          Scorecard
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-[var(--muted-foreground)]">
            Overall
          </span>
          <span
            className={`font-serif text-3xl font-bold tabular-nums ${getScoreColor(
              avgScore
            )}`}
          >
            {avgScore.toFixed(1)}
          </span>
          <span className="text-sm text-[var(--muted-foreground)]">/10</span>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {entries.map(([key, value], i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-[var(--foreground)]/70">
                {SCORE_LABELS[key] || key}
              </span>
              <span
                className={`text-sm font-semibold tabular-nums ${getScoreColor(
                  value.score
                )}`}
              >
                {value.score}
              </span>
            </div>
            <div className="h-1.5 bg-[var(--foreground)]/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${value.score * 10}%` }}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.05 }}
                className={`h-full rounded-full ${getScoreBarColor(
                  value.score
                )}`}
              />
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              {value.why}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
