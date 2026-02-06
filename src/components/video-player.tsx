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
      transition={{ duration: 0.4 }}
      className={`rounded-xl overflow-hidden bg-black border border-white/10 ${className}`}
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
