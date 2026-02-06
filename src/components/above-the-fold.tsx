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
      transition={{ duration: 0.4, delay: 0.1 }}
      className="rounded-xl bg-[var(--card)] border border-white/10 p-6"
    >
      <h2 className="text-lg font-semibold text-white mb-4">
        Above the Fold (0–5s)
      </h2>
      <div className="space-y-4">
        <div>
          <p className="text-sm text-white/50 mb-1">
            What it seems to be
          </p>
          <p className="text-sm text-white/90">{data.what_it_seems_to_be}</p>
        </div>
        {data.what_is_unclear.length > 0 && (
          <div>
            <p className="text-sm text-white/50 mb-2">What&apos;s unclear</p>
            <ul className="space-y-1">
              {data.what_is_unclear.map((item, i) => (
                <li
                  key={i}
                  className="text-sm text-amber-400/80 flex items-start gap-2"
                >
                  <span className="mt-1 shrink-0 w-1 h-1 rounded-full bg-amber-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.recommendations.length > 0 && (
          <div>
            <p className="text-sm text-white/50 mb-2">Recommendations</p>
            <ul className="space-y-1">
              {data.recommendations.map((item, i) => (
                <li
                  key={i}
                  className="text-sm text-[var(--primary)]/80 flex items-start gap-2"
                >
                  <span className="mt-1 shrink-0 w-1 h-1 rounded-full bg-[var(--primary)]" />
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
