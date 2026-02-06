"use client";

import { motion } from "framer-motion";
import { JobStatus } from "@/lib/types";

const STEPS = [
  {
    key: "recording",
    label: "Recording walkthrough",
    description: "Capturing a scroll-through of the website",
  },
  {
    key: "analyzing",
    label: "Analyzing visuals & motion",
    description: "AI is reviewing design, motion, and UX",
  },
  {
    key: "complete",
    label: "Writing recommendations",
    description: "Generating actionable feedback",
  },
] as const;

function getStepIndex(status: JobStatus): number {
  switch (status) {
    case "pending":
    case "recording":
      return 0;
    case "analyzing":
      return 1;
    case "complete":
      return 2;
    default:
      return -1;
  }
}

interface ProgressStepperProps {
  status: JobStatus;
}

export function ProgressStepper({ status }: ProgressStepperProps) {
  const currentIndex = getStepIndex(status);

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="space-y-6">
        {STEPS.map((step, i) => {
          const isActive = i === currentIndex;
          const isDone = i < currentIndex || status === "complete";

          return (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.15 }}
              className="flex items-start gap-4"
            >
              <div className="relative flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                    isDone
                      ? "border-[var(--primary)] bg-[var(--primary)]"
                      : isActive
                      ? "border-[var(--primary)] bg-transparent"
                      : "border-white/20 bg-transparent"
                  }`}
                >
                  {isDone ? (
                    <svg
                      className="w-5 h-5 text-black"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : isActive ? (
                    <div className="w-3 h-3 rounded-full bg-[var(--primary)] animate-pulse" />
                  ) : (
                    <span className="text-sm text-white/30">{i + 1}</span>
                  )}
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`w-0.5 h-8 mt-1 transition-colors duration-500 ${
                      isDone ? "bg-[var(--primary)]" : "bg-white/10"
                    }`}
                  />
                )}
              </div>
              <div className="pt-1.5">
                <p
                  className={`text-sm font-medium transition-colors ${
                    isActive
                      ? "text-white"
                      : isDone
                      ? "text-white/70"
                      : "text-white/30"
                  }`}
                >
                  {step.label}
                  {isActive && (
                    <span className="ml-2 inline-flex">
                      <span className="animate-pulse">...</span>
                    </span>
                  )}
                </p>
                <p className="text-xs text-white/40 mt-0.5">
                  {step.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
