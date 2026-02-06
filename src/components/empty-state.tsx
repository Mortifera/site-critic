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

export function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ease: [0.25, 1, 0.5, 1] }}
      className="flex flex-col items-center justify-center text-center py-16 px-8"
    >
      {icon && (
        <div className="w-16 h-16 rounded-2xl bg-[var(--foreground)]/5 flex items-center justify-center mb-4 text-[var(--muted-foreground)]">
          {icon}
        </div>
      )}
      <h3 className="font-serif text-xl font-semibold text-[var(--foreground)] mb-2">
        {title}
      </h3>
      <p className="text-sm text-[var(--muted-foreground)] max-w-sm mb-6">
        {description}
      </p>
      {action &&
        (action.href ? (
          <a
            href={action.href}
            className="px-6 py-2.5 rounded-lg bg-[var(--ui-dark)] text-white font-semibold text-sm transition-all duration-300 hover:bg-[var(--foreground)] active:scale-[0.97]"
          >
            {action.label}
          </a>
        ) : (
          <button
            onClick={action.onClick}
            className="px-6 py-2.5 rounded-lg bg-[var(--ui-dark)] text-white font-semibold text-sm transition-all duration-300 hover:bg-[var(--foreground)] active:scale-[0.97]"
          >
            {action.label}
          </button>
        ))}
    </motion.div>
  );
}
