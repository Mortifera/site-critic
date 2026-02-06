"use client";

import { motion } from "framer-motion";

interface QuickWinsProps {
  wins: string[];
}

export function QuickWins({ wins }: QuickWinsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-xl bg-[var(--card)] border border-[var(--primary)]/20 p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <svg
          className="w-5 h-5 text-[var(--primary)]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h2 className="text-lg font-semibold text-white">
          60-Minute Quick Wins
        </h2>
      </div>
      <ul className="space-y-2">
        {wins.map((win, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-start gap-3 text-sm text-white/80"
          >
            <span className="text-[var(--primary)] font-mono text-xs mt-0.5 shrink-0">
              {String(i + 1).padStart(2, "0")}
            </span>
            {win}
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}
