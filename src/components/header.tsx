"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useByok } from "@/lib/byok-context";

export function Header() {
  const { isByok, keys, promptForKeys } = useByok();
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
      className="fixed top-0 left-0 right-0 z-50 h-[60px] flex items-center justify-between px-6 md:px-10"
      style={{
        background: "rgba(242, 240, 233, 0.7)",
        backdropFilter: "blur(14px) saturate(180%)",
        WebkitBackdropFilter: "blur(14px) saturate(180%)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.35)",
        boxShadow: "0 8px 32px rgba(31, 38, 135, 0.06)",
      }}
    >
      <Link href="/" className="flex items-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E8E6DF]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.svg"
            alt="SiteCritic"
            width={22}
            height={22}
            className="w-[22px] h-[22px]"
          />
          <span className="font-serif text-lg font-bold tracking-tight text-[var(--foreground)]">
            Site
          </span>
          <span className="font-serif text-lg font-bold italic tracking-tight text-[var(--primary)] -ml-1.5">
            Critic
          </span>
        </span>
      </Link>

      <div className="flex items-center gap-3">
        {isByok && keys && (
          <button
            onClick={promptForKeys}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[var(--foreground)]/15 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground)]/70 hover:border-[var(--foreground)]/30 hover:text-[var(--foreground)] transition-all duration-300"
            title="Manage API Keys"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
            </svg>
            Keys
          </button>
        )}
        <Link
          href="/"
          className="hidden sm:inline-flex items-center px-4 py-2 rounded-md border border-[var(--foreground)]/15 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground)]/70 hover:border-[var(--foreground)]/30 hover:text-[var(--foreground)] transition-all duration-300"
        >
          New Analysis
        </Link>
        <Link
          href="/"
          className="w-9 h-9 rounded-md bg-[var(--ui-dark)] flex items-center justify-center hover:bg-[var(--foreground)] transition-colors duration-300"
        >
          <svg
            className="w-4 h-4 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
        </Link>
      </div>
    </motion.header>
  );
}
