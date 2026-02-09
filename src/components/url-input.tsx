"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const EXAMPLE_URLS = [
  "https://linear.app",
  "https://vercel.com",
  "https://stripe.com",
];

interface UrlInputProps {
  onSubmit: (url: string, device: string, depth: string) => void;
  isLoading?: boolean;
}

export function UrlInput({ onSubmit, isLoading }: UrlInputProps) {
  const [url, setUrl] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const [device, setDevice] = useState("desktop");
  const [depth, setDepth] = useState("quick");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    let normalizedUrl = url.trim();
    if (!normalizedUrl) {
      setError("Please enter a URL");
      return;
    }

    if (
      !normalizedUrl.startsWith("http://") &&
      !normalizedUrl.startsWith("https://")
    ) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      setError("Please enter a valid URL");
      return;
    }

    onSubmit(normalizedUrl, device, depth);
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: [0.25, 1, 0.5, 1] }}
      className="w-full max-w-2xl mx-auto"
    >
      <div
        className="relative rounded-2xl p-2"
        style={{
          background: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(14px) saturate(180%)",
          WebkitBackdropFilter: "blur(14px) saturate(180%)",
          border: "1px solid rgba(255, 255, 255, 0.5)",
          boxShadow:
            "0 20px 50px rgba(0,0,0,0.08), 0 8px 32px rgba(31, 38, 135, 0.04)",
        }}
      >
        <div className="relative flex items-center">
          <input
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError("");
            }}
            placeholder="Enter any website URL..."
            disabled={isLoading}
            className="w-full h-12 px-5 pr-36 rounded-xl bg-transparent text-[var(--foreground)] placeholder-[var(--muted-foreground)]/60 text-base outline-none disabled:opacity-50"
            aria-label="Website URL"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="shine-btn absolute right-1 top-1/2 -translate-y-1/2 h-10 px-6 rounded-lg bg-[var(--ui-dark)] text-white font-semibold text-sm transition-all duration-300 hover:bg-[var(--foreground)] active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Starting...
              </span>
            ) : (
              "Analyze"
            )}
          </button>
        </div>
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-sm text-[var(--score-negative)]"
        >
          {error}
        </motion.p>
      )}

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
          <span>Try:</span>
          {EXAMPLE_URLS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setUrl(example)}
              className="hover:text-[var(--foreground)] transition-colors duration-200 underline underline-offset-2 decoration-[var(--border)]"
            >
              {example.replace("https://", "")}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowOptions(!showOptions)}
          className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors duration-200"
        >
          {showOptions ? "Hide options" : "Options"}
        </button>
      </div>

      {showOptions && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 p-5 rounded-xl bg-[var(--card)] border border-[var(--border)] grid grid-cols-2 gap-6"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.04)" }}
        >
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-foreground)] mb-3">
              Device
            </label>
            <div className="flex gap-2">
              {(["desktop", "mobile"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDevice(d)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    device === d
                      ? "bg-[var(--ui-dark)] text-white"
                      : "bg-[var(--background)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]"
                  }`}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted-foreground)] mb-3">
              Depth
            </label>
            <div className="flex gap-2">
              {(["quick", "deep"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDepth(d)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    depth === d
                      ? "bg-[var(--ui-dark)] text-white"
                      : "bg-[var(--background)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-[var(--border)]"
                  }`}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </motion.form>
  );
}
