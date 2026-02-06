"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center text-center py-16 px-8"
    >
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 text-white/30">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-white/50 max-w-sm mb-6">{description}</p>
      {action && (
        action.href ? (
          <a
            href={action.href}
            className="px-6 py-2.5 rounded-lg bg-[var(--primary)] text-black font-semibold text-sm transition-all hover:brightness-110 active:scale-[0.97]"
          >
            {action.label}
          </a>
        ) : (
          <button
            onClick={action.onClick}
            className="px-6 py-2.5 rounded-lg bg-[var(--primary)] text-black font-semibold text-sm transition-all hover:brightness-110 active:scale-[0.97]"
          >
            {action.label}
          </button>
        )
      )}
    </motion.div>
  );
}
