"use client";

import { motion } from "framer-motion";
import { Recommendation } from "@/lib/types";

const IMPACT_STYLES: Record<string, string> = {
  high: "bg-emerald-500/15 text-emerald-400",
  med: "bg-amber-500/15 text-amber-400",
  low: "bg-white/10 text-white/50",
};

const EFFORT_STYLES: Record<string, string> = {
  low: "bg-emerald-500/15 text-emerald-400",
  med: "bg-amber-500/15 text-amber-400",
  high: "bg-red-500/15 text-red-400",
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
      transition={{ delay: index * 0.08 }}
      className="rounded-xl bg-[var(--card)] border border-white/10 p-4 hover:border-white/20 transition-colors"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="text-sm font-semibold text-white">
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
      <p className="text-sm text-white/60">{recommendation.how}</p>
    </motion.div>
  );
}
