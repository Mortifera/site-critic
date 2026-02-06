"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const DIMENSIONS = [
  { key: "clarity_above_fold", label: "Clarity Above Fold" },
  { key: "visual_polish", label: "Visual Polish" },
  { key: "motion_system_quality", label: "Motion System" },
  { key: "scroll_narrative", label: "Scroll Narrative" },
  { key: "usability_affordances", label: "Usability" },
  { key: "trust_and_credibility", label: "Trust & Credibility" },
  { key: "accessibility_basics", label: "Accessibility" },
  { key: "perceived_performance_smoothness", label: "Performance Feel" },
] as const;

const PHRASES = [
  "Checking visual hierarchy...",
  "Evaluating color contrast...",
  "Reviewing motion design...",
  "Analyzing scroll behavior...",
  "Inspecting interactive states...",
  "Assessing trust signals...",
  "Checking accessibility patterns...",
  "Measuring perceived speed...",
];

function VideoWithScanOverlay({ videoUrl }: { videoUrl: string }) {
  return (
    <div
      className="relative rounded-xl overflow-hidden border border-[var(--primary)]/20"
      style={{ boxShadow: "0 8px 30px rgba(197, 160, 89, 0.08)" }}
    >
      <video
        src={videoUrl}
        autoPlay
        muted
        loop
        playsInline
        className="w-full aspect-video object-cover"
      />
      {/* Scanning line overlay */}
      <motion.div
        className="absolute left-0 right-0 h-[2px] pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(197,160,89,0.5), transparent)",
        }}
        animate={{ top: ["0%", "100%"] }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      {/* Analyzing badge */}
      <div className="absolute top-3 left-3 flex items-center gap-2 bg-[var(--card)]/90 backdrop-blur-sm rounded-full px-3 py-1.5 border border-[var(--border)]">
        <div className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
        <span className="text-xs font-medium text-[var(--foreground)]/70">
          Analyzing
        </span>
      </div>
    </div>
  );
}

function DimensionScanner({ activeDimension }: { activeDimension: number }) {
  const scannedCount = Math.min(activeDimension + 1, DIMENSIONS.length);

  return (
    <div
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5"
      style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-[var(--foreground)]/70">
          Dimension Analysis
        </h3>
        <span className="text-xs font-mono text-[var(--muted-foreground)]">
          {scannedCount}/{DIMENSIONS.length}
        </span>
      </div>
      <div className="space-y-2">
        {DIMENSIONS.map((dim, i) => {
          const isActive = i === activeDimension;
          const isScanned = i < activeDimension;
          const isPending = i > activeDimension;

          return (
            <motion.div
              key={dim.key}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors duration-300 ${
                isActive ? "bg-[var(--primary)]/8" : "bg-transparent"
              }`}
            >
              {/* Status indicator */}
              <div className="flex-shrink-0">
                {isScanned ? (
                  <svg
                    className="w-4 h-4 text-[var(--primary)]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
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
                  <div className="w-3 h-3 rounded-full bg-[var(--border)]" />
                )}
              </div>

              {/* Label + progress bar */}
              <div className="flex-1 min-w-0">
                <span
                  className={`text-sm transition-colors duration-300 ${
                    isActive
                      ? "text-[var(--foreground)] font-medium"
                      : isScanned
                      ? "text-[var(--muted-foreground)]"
                      : isPending
                      ? "text-[var(--muted-foreground)]/50"
                      : ""
                  }`}
                >
                  {dim.label}
                </span>
                {isActive && (
                  <div className="mt-1.5 h-1 rounded-full bg-[var(--border)] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-[var(--primary)]"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 4, ease: "linear" }}
                      key={activeDimension}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

interface AnalysisPreviewProps {
  videoUrl: string;
}

export function AnalysisPreview({ videoUrl }: AnalysisPreviewProps) {
  const [activeDimension, setActiveDimension] = useState(0);
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveDimension((prev) => (prev + 1) % DIMENSIONS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
      className="w-full"
    >
      <div className="text-center mb-8">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-3">
          Analyzing your site
        </h1>
        <p className="text-[var(--muted-foreground)] text-sm">
          Our AI is reviewing your site&apos;s design and UX
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
        >
          <VideoWithScanOverlay videoUrl={videoUrl} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <DimensionScanner activeDimension={activeDimension} />
        </motion.div>
      </div>

      {/* Rotating phrase */}
      <div className="text-center h-6">
        <AnimatePresence mode="wait">
          <motion.p
            key={phraseIndex}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.3 }}
            className="text-sm font-mono text-[var(--primary)]"
          >
            {PHRASES[phraseIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
