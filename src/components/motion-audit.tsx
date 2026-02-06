"use client";

import { motion } from "framer-motion";
import { AnalysisResult } from "@/lib/types";

interface MotionAuditProps {
  data: AnalysisResult["motion_audit"];
  microInteractions: AnalysisResult["micro_interactions"];
}

export function MotionAudit({ data, microInteractions }: MotionAuditProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
      className="space-y-5"
    >
      <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
        Motion & Micro-Interactions
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* What works */}
        <div
          className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5"
          style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.03)" }}
        >
          <h3 className="text-sm font-semibold text-[var(--score-positive)] mb-3">
            What Works
          </h3>
          <ul className="space-y-2">
            {data.what_works.map((item, i) => (
              <li
                key={i}
                className="text-sm text-[var(--foreground)]/70 flex items-start gap-2"
              >
                <svg
                  className="w-4 h-4 text-[var(--score-positive)] mt-0.5 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* What hurts */}
        <div
          className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5"
          style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.03)" }}
        >
          <h3 className="text-sm font-semibold text-[var(--score-negative)] mb-3">
            What Hurts
          </h3>
          <ul className="space-y-2">
            {data.what_hurts.map((item, i) => (
              <li
                key={i}
                className="text-sm text-[var(--foreground)]/70 flex items-start gap-2"
              >
                <svg
                  className="w-4 h-4 text-[var(--score-negative)] mt-0.5 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Missing states */}
      {microInteractions.missing_states.length > 0 && (
        <div
          className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5"
          style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.03)" }}
        >
          <h3 className="text-sm font-semibold text-[var(--score-medium)] mb-3">
            Missing Interaction States
          </h3>
          <div className="flex flex-wrap gap-2">
            {microInteractions.missing_states.map((state, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-[var(--score-medium)]/8 text-[var(--score-medium)] text-xs font-medium"
              >
                {state}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Sound of 2026 */}
      {microInteractions.sound_of_2026_suggestions.length > 0 && (
        <div
          className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5"
          style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.03)" }}
        >
          <h3 className="text-sm font-semibold text-[var(--primary)] mb-3">
            Sound of 2026 Suggestions
          </h3>
          <ul className="space-y-2">
            {microInteractions.sound_of_2026_suggestions.map((item, i) => (
              <li
                key={i}
                className="text-sm text-[var(--foreground)]/70 flex items-start gap-2"
              >
                <span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
