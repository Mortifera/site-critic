"use client";

import { motion } from "framer-motion";
import { TimelineNote } from "@/lib/types";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface TimelineListProps {
  notes: TimelineNote[];
}

export function TimelineList({ notes }: TimelineListProps) {
  return (
    <div className="space-y-5">
      <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
        Timeline Critique
      </h2>
      <div className="space-y-3">
        {notes.map((note, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, ease: [0.25, 1, 0.5, 1] }}
            className="rounded-xl bg-[var(--card)] border border-[var(--border)] p-5 hover:bg-[var(--card-hover)] transition-colors duration-200"
            style={{ boxShadow: "0 2px 10px rgba(0,0,0,0.03)" }}
          >
            <div className="flex items-center gap-2 mb-2.5">
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] text-xs font-mono font-medium">
                {formatTime(note.t_start_sec)} – {formatTime(note.t_end_sec)}
              </span>
              <span className="text-sm text-[var(--foreground)]/60">
                {note.what_user_sees}
              </span>
            </div>
            <p className="text-sm text-[var(--foreground)]/80 mb-2.5">
              {note.critique}
            </p>
            <div className="flex items-start gap-2 text-sm">
              <span className="text-[var(--primary)] mt-0.5 shrink-0">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </span>
              <span className="text-[var(--foreground)]/60">
                {note.recommendation}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
