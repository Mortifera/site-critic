"use client";

import { motion } from "framer-motion";

interface VideoPlayerProps {
  url: string;
  className?: string;
}

export function VideoPlayer({ url, className = "" }: VideoPlayerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
      className={`rounded-xl overflow-hidden bg-[var(--foreground)] border border-[var(--border)] ${className}`}
      style={{ boxShadow: "0 8px 30px rgba(0,0,0,0.08)" }}
    >
      <video
        src={url}
        controls
        playsInline
        className="w-full aspect-video"
        preload="metadata"
      >
        <track kind="captions" />
        Your browser does not support the video element.
      </video>
    </motion.div>
  );
}
