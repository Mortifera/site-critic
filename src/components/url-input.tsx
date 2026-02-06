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
      transition={{ duration: 0.5, delay: 0.2 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div className="relative">
        <input
          type="text"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setError("");
          }}
          placeholder="https://example.com"
          disabled={isLoading}
          className="w-full h-14 px-5 pr-40 rounded-xl bg-[var(--card)] border border-white/10 text-white placeholder-white/30 text-lg outline-none transition-all duration-200 focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 disabled:opacity-50"
          aria-label="Website URL"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="absolute right-2 top-1/2 -translate-y-1/2 h-10 px-6 rounded-lg bg-[var(--primary)] text-black font-semibold text-sm transition-all duration-200 hover:brightness-110 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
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
            "Get AI Feedback"
          )}
        </button>
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-white/40">
          <span>Try:</span>
          {EXAMPLE_URLS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setUrl(example)}
              className="hover:text-white/70 transition-colors underline underline-offset-2"
            >
              {example.replace("https://", "")}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowOptions(!showOptions)}
          className="text-sm text-white/40 hover:text-white/70 transition-colors"
        >
          {showOptions ? "Hide options" : "Options"}
        </button>
      </div>

      {showOptions && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 p-4 rounded-xl bg-[var(--card)] border border-white/10 grid grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-sm text-white/50 mb-2">Device</label>
            <div className="flex gap-2">
              {(["desktop", "mobile"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDevice(d)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    device === d
                      ? "bg-[var(--primary)] text-black"
                      : "bg-white/5 text-white/60 hover:bg-white/10"
                  }`}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm text-white/50 mb-2">Depth</label>
            <div className="flex gap-2">
              {(["quick", "deep"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDepth(d)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    depth === d
                      ? "bg-[var(--primary)] text-black"
                      : "bg-white/5 text-white/60 hover:bg-white/10"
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
