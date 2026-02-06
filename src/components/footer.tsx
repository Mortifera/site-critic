"use client";

import { motion } from "framer-motion";

export function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="py-20 px-6 text-center"
    >
      {/* Decorative divider with logo */}
      <div className="flex items-center justify-center gap-4 mb-10">
        <div className="h-px w-16 bg-gradient-to-r from-transparent to-[var(--primary)]/30" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo.svg"
          alt=""
          width={36}
          height={36}
          className="w-9 h-9 opacity-70"
        />
        <div className="h-px w-16 bg-gradient-to-l from-transparent to-[var(--primary)]/30" />
      </div>

      {/* Logo emblem */}
      <div className="mb-6">
        <span className="font-serif text-2xl font-bold tracking-tight text-[var(--foreground)]">
          Site
        </span>
        <span className="font-serif text-2xl font-bold italic tracking-tight text-[var(--primary)]">
          Critic
        </span>
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[var(--muted-foreground)] mb-6">
        AI-Powered Design Critique
      </p>

      <div className="flex items-center justify-center gap-6 text-xs text-[var(--muted-foreground)]">
        <span>
          Powered by{" "}
          <span className="text-[var(--foreground)]/60">Gemini</span> &{" "}
          <span className="text-[var(--foreground)]/60">Urlbox</span>
        </span>
      </div>
    </motion.footer>
  );
}
