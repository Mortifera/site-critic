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
      transition={{ duration: 0.4, delay }}
    >
      <h2 className="text-lg font-semibold text-white mb-4">{title}</h2>
      {children}
    </motion.section>
  );
}
