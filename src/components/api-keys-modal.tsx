"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useByok } from "@/lib/byok-context";
import { useLenis } from "@/components/smooth-scroll";

const easeOutQuart = [0.25, 1, 0.5, 1] as const;

export function ApiKeysModal() {
  const { isModalOpen, closeModal, submitKeys, keys, config } = useByok();
  const lenis = useLenis();

  const [urlboxSecret, setUrlboxSecret] = useState("");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [saving, setSaving] = useState(false);

  // Pre-fill with existing stored keys when modal opens
  useEffect(() => {
    if (isModalOpen) {
      setUrlboxSecret(keys?.urlboxSecret ?? "");
      setGeminiApiKey(keys?.geminiApiKey ?? "");
      lenis.stop();
    }
    return () => {
      lenis.start();
    };
  }, [isModalOpen, keys, lenis]);

  // Escape to close
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeModal();
    }
    if (isModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isModalOpen, closeModal]);

  if (!isModalOpen || !config) return null;

  const canSubmit =
    (!config.needsUrlboxSecret || urlboxSecret.trim()) &&
    (!config.needsGeminiKey || geminiApiKey.trim());

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSaving(true);
    await submitKeys({
      urlboxSecret: urlboxSecret.trim() || undefined,
      geminiApiKey: geminiApiKey.trim() || undefined,
    });
    setSaving(false);
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[60] bg-black/30 backdrop-blur-sm"
        onClick={closeModal}
      />

      {/* Panel */}
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.35, ease: easeOutQuart }}
          className="w-full max-w-md rounded-2xl bg-[var(--card)] border border-[var(--border)] pointer-events-auto"
          style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.12)" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-6 pb-2">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
                API Keys Required
              </h2>
              <p className="text-sm text-[var(--muted-foreground)] mt-1">
                Running in open-source mode
              </p>
            </div>
            <button
              onClick={closeModal}
              className="p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors duration-200"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-6 pb-6 pt-3">
            <div className="space-y-4">
              {config.needsUrlboxSecret && (
                <div>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
                    Urlbox Secret
                  </label>
                  <input
                    type="password"
                    value={urlboxSecret}
                    onChange={(e) => setUrlboxSecret(e.target.value)}
                    placeholder="Your Urlbox API secret"
                    className="w-full px-3 py-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)]/60 outline-none focus:border-[var(--primary)] transition-colors duration-200"
                    autoFocus
                  />
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Get your key at{" "}
                    <a
                      href="https://urlbox.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--primary)] hover:underline"
                    >
                      urlbox.com
                    </a>
                  </p>
                </div>
              )}

              {config.needsGeminiKey && (
                <div>
                  <label className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
                    Gemini API Key
                  </label>
                  <input
                    type="password"
                    value={geminiApiKey}
                    onChange={(e) => setGeminiApiKey(e.target.value)}
                    placeholder="Your Google Gemini API key"
                    className="w-full px-3 py-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)]/60 outline-none focus:border-[var(--primary)] transition-colors duration-200"
                    autoFocus={!config.needsUrlboxSecret}
                  />
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Requires access to <code className="font-mono text-[10px] bg-[var(--foreground)]/5 px-1 py-0.5 rounded">gemini-3-pro-preview</code>.
                    Get a key at{" "}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--primary)] hover:underline"
                    >
                      aistudio.google.com
                    </a>
                  </p>
                </div>
              )}
            </div>

            {/* Privacy note */}
            <div className="mt-5 flex items-start gap-2 px-3 py-2.5 rounded-lg bg-[var(--foreground)]/[0.03]">
              <svg
                className="w-4 h-4 text-[var(--muted-foreground)] mt-0.5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                />
              </svg>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                Keys are stored locally in your browser and never saved on the server.
                They&apos;re sent as request headers only when needed.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={!canSubmit || saving}
              className="mt-5 w-full py-2.5 rounded-lg bg-[var(--ui-dark)] text-white font-semibold text-sm transition-all duration-300 hover:bg-[var(--foreground)] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save & Continue"}
            </button>
          </form>
        </motion.div>
      </div>
    </>
  );
}
