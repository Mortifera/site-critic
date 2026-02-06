"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { UrlInput } from "@/components/url-input";

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(url: string, device: string, depth: string) {
    setIsLoading(true);
    toast.info("Starting analysis...");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, device, depth }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to start analysis");
        setIsLoading(false);
        return;
      }

      toast.success("Analysis started!");
      router.push(`/analyze?jobId=${data.jobId}`);
    } catch {
      toast.error("Something went wrong. Please try again.");
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-2xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-5xl font-bold tracking-tight text-white mb-3">
            Site
            <span className="text-[var(--primary)]">Critic</span>
          </h1>
          <p className="text-lg text-white/50 mb-12 max-w-md mx-auto">
            AI-powered design feedback from a walkthrough recording of your
            website. Paste a URL, get a designer-grade critique.
          </p>
        </motion.div>

        <UrlInput onSubmit={handleSubmit} isLoading={isLoading} />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-16 grid grid-cols-3 gap-8 text-center"
        >
          {[
            {
              label: "Record",
              desc: "We scroll through your site like a real user",
            },
            {
              label: "Analyze",
              desc: "AI critiques design, motion, and UX",
            },
            {
              label: "Improve",
              desc: "Get prioritized, actionable fixes",
            },
          ].map((step, i) => (
            <div key={step.label} className="space-y-2">
              <div className="w-8 h-8 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] text-sm font-semibold flex items-center justify-center mx-auto">
                {i + 1}
              </div>
              <p className="text-sm font-medium text-white">{step.label}</p>
              <p className="text-xs text-white/40">{step.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
