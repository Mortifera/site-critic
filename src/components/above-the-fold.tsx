"use client";

import { motion } from "framer-motion";
import { AnalysisResult } from "@/lib/types";

interface AboveTheFoldProps {
  data: AnalysisResult["above_the_fold"];
}

export function AboveTheFold({ data }: AboveTheFoldProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1, ease: [0.25, 1, 0.5, 1] }}
      className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-6"
      style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}
    >
      <h2 className="font-serif text-xl font-semibold text-[var(--foreground)] mb-5">
        Above the Fold (0–5s)
      </h2>
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-foreground)] mb-1.5">
            What it seems to be
          </p>
          <p className="text-sm text-[var(--foreground)]/90">
            {data.what_it_seems_to_be}
          </p>
        </div>
        {data.what_is_unclear.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-foreground)] mb-2">
              What&apos;s unclear
            </p>
            <ul className="space-y-1.5">
              {data.what_is_unclear.map((item, i) => (
                <li
                  key={i}
                  className="text-sm text-[var(--score-medium)] flex items-start gap-2"
                >
                  <span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-[var(--score-medium)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.recommendations.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-foreground)] mb-2">
              Recommendations
            </p>
            <ul className="space-y-1.5">
              {data.recommendations.map((item, i) => (
                <li
                  key={i}
                  className="text-sm text-[var(--score-positive)] flex items-start gap-2"
                >
                  <span className="mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-[var(--score-positive)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
}
