"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface SectionProps {
  title: string;
  children: ReactNode;
  delay?: number;
}

export function Section({ title, children, delay = 0 }: SectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.25, 1, 0.5, 1] }}
    >
      <h2 className="font-serif text-xl font-semibold text-[var(--foreground)] mb-5">
        {title}
      </h2>
      {children}
    </motion.section>
  );
}
