"use client";

import { motion } from "framer-motion";
import { Recommendation } from "@/lib/types";

const IMPACT_STYLES: Record<string, string> = {
  high: "bg-[var(--score-positive)]/10 text-[var(--score-positive)]",
  med: "bg-[var(--score-medium)]/10 text-[var(--score-medium)]",
  low: "bg-[var(--foreground)]/5 text-[var(--muted-foreground)]",
};

const EFFORT_STYLES: Record<string, string> = {
  low: "bg-[var(--score-positive)]/10 text-[var(--score-positive)]",
  med: "bg-[var(--score-medium)]/10 text-[var(--score-medium)]",
  high: "bg-[var(--score-negative)]/10 text-[var(--score-negative)]",
};

interface RecommendationCardProps {
  recommendation: Recommendation;
  index: number;
}

export function RecommendationCard({
  recommendation,
  index,
}: RecommendationCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, ease: [0.25, 1, 0.5, 1] }}
      className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5 hover:bg-[var(--card-hover)] transition-colors duration-200"
      style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.03)" }}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="font-serif text-base font-semibold text-[var(--foreground)]">
          {recommendation.title}
        </h3>
        <div className="flex gap-1.5 shrink-0">
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
              IMPACT_STYLES[recommendation.impact]
            }`}
          >
            {recommendation.impact} impact
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
              EFFORT_STYLES[recommendation.effort]
            }`}
          >
            {recommendation.effort} effort
          </span>
        </div>
      </div>
      <p className="text-sm text-[var(--foreground)]/60">
        {recommendation.how}
      </p>
    </motion.div>
  );
}
