"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { UrlInput } from "@/components/url-input";
import { useByok } from "@/lib/byok-context";
import Image from "next/image";

const easeOutQuart = [0.25, 1, 0.5, 1] as const;

const STEPS = [
  {
    title: "Record",
    description:
      "We scroll through your entire site like a real user, capturing every interaction as a video walkthrough.",
    image: "/images/step-record.png",
  },
  {
    title: "Analyze",
    description:
      "AI watches the recording and critiques design, motion, typography, UX, and narrative flow frame by frame.",
    image: "/images/step-analyze.png",
  },
  {
    title: "Report",
    description:
      "Get a structured critique with scores, timestamped observations, and prioritized fixes you can ship today.",
    image: "/images/step-report.png",
  },
];

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { isByok, configLoaded, keys, promptForKeys, getKeyHeaders } = useByok();
  const pendingSubmission = useRef<{ url: string; device: string; depth: string } | null>(null);

  const doSubmit = useCallback(async (url: string, device: string, depth: string) => {
    setIsLoading(true);
    toast.info("Starting analysis...");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getKeyHeaders() },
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
  }, [getKeyHeaders, router]);

  // Auto-retry pending submission after keys are entered
  useEffect(() => {
    if (pendingSubmission.current && keys) {
      const { url, device, depth } = pendingSubmission.current;
      pendingSubmission.current = null;
      doSubmit(url, device, depth);
    }
  }, [keys, doSubmit]);

  function handleSubmit(url: string, device: string, depth: string) {
    if (isByok && !keys?.urlboxSecret && !keys?.geminiApiKey) {
      pendingSubmission.current = { url, device, depth };
      promptForKeys();
      return;
    }
    doSubmit(url, device, depth);
  }

  return (
    <main className="pt-[60px]">
      {/* ============ HERO SECTION ============ */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-6 overflow-hidden">
        {/* Background orb with parallax feel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.6, scale: 1 }}
          transition={{ duration: 1.5, ease: easeOutQuart }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <Image
            src="/images/hero-orb.png"
            alt=""
            width={900}
            height={500}
            className="w-[min(900px,100vw)] opacity-50 select-none"
            priority
          />
        </motion.div>

        <div className="relative z-10 w-full max-w-3xl mx-auto text-center">
          {isByok && configLoaded && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: easeOutQuart }}
              className="mb-4"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
                Open Source Version
              </span>
            </motion.div>
          )}
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: easeOutQuart }}
            className="font-serif text-[clamp(2.5rem,7vw,6rem)] leading-[1.05] font-bold tracking-[-0.02em] text-[var(--foreground)] mb-6"
          >
            Get a designer-grade{" "}
            <em className="text-[var(--primary)]">critique</em> of any website.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: easeOutQuart }}
            className="text-lg md:text-xl text-[var(--muted-foreground)] max-w-lg mx-auto mb-12"
          >
            Paste a URL. Our AI records a walkthrough, then delivers
            timestamped, scored, actionable feedback.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: easeOutQuart }}
          >
            <UrlInput onSubmit={handleSubmit} isLoading={isLoading} />
          </motion.div>
        </div>
      </section>

      {/* ============ NARRATIVE SECTION ============ */}
      <section className="py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1, ease: easeOutQuart }}
            className="font-serif text-[clamp(1.5rem,4vw,3rem)] leading-[1.3] tracking-[-0.01em] text-[var(--foreground)]"
          >
            Most design feedback is{" "}
            <span className="text-[var(--muted-foreground)]">vague</span>.{" "}
            Ours is{" "}
            <em className="text-[var(--primary)]">timestamped</em>,{" "}
            <em className="text-[var(--primary)]">scored</em>, and{" "}
            <em className="text-[var(--primary)]">specific</em> — like having a
            senior designer review every scroll, every transition, every pixel.
          </motion.p>
        </div>
      </section>

      {/* ============ STEPS SECTION ============ */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: easeOutQuart }}
          className="text-center mb-20"
        >
          <h2 className="font-serif text-[clamp(1.8rem,3.5vw,3rem)] font-bold tracking-[-0.02em] text-[var(--foreground)] mb-4">
            How it works
          </h2>
          <p className="text-[var(--muted-foreground)] max-w-md mx-auto">
            Three steps. One URL. A complete design audit.
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.6,
                delay: i * 0.15,
                ease: easeOutQuart,
              }}
              className="text-center"
            >
              <div className="relative w-full aspect-[16/10] mb-8 rounded-xl overflow-hidden bg-[var(--card)] border border-[var(--border)]" style={{ boxShadow: "0 8px 30px rgba(0,0,0,0.04)" }}>
                <Image
                  src={step.image}
                  alt={step.title}
                  fill
                  className="object-contain p-6"
                />
              </div>
              <div className="flex items-center justify-center gap-3 mb-3">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--primary)]">
                  Step {i + 1}
                </span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-[var(--foreground)] mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed max-w-xs mx-auto">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ============ WHAT YOU GET SECTION ============ */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: easeOutQuart }}
            className="text-center mb-16"
          >
            <h2 className="font-serif text-[clamp(1.8rem,3.5vw,3rem)] font-bold tracking-[-0.02em] text-[var(--foreground)] mb-4">
              What you get
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                label: "Scorecard",
                desc: "8 dimensions scored 1-10 with explanations",
              },
              {
                label: "Timeline Critique",
                desc: "Timestamped observations tied to specific moments",
              },
              {
                label: "Top Recommendations",
                desc: "Prioritized by impact and effort",
              },
              {
                label: "Motion Audit",
                desc: "What works, what hurts, what's missing",
              },
              {
                label: "Above-the-Fold Read",
                desc: "What users think your site does in 5 seconds",
              },
              {
                label: "60-Minute Quick Wins",
                desc: "Changes you can ship right now",
              },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.08,
                  ease: easeOutQuart,
                }}
                className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--card-hover)] transition-colors duration-300"
                style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}
              >
                <h3 className="font-serif text-lg font-semibold text-[var(--foreground)] mb-1">
                  {item.label}
                </h3>
                <p className="text-sm text-[var(--muted-foreground)]">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA SECTION ============ */}
      <section className="py-32 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: easeOutQuart }}
          className="max-w-2xl mx-auto text-center"
        >
          <h2 className="font-serif text-[clamp(1.8rem,4vw,3.5rem)] font-bold tracking-[-0.02em] text-[var(--foreground)] mb-6">
            Ready to see your site through{" "}
            <em className="text-[var(--primary)]">fresh eyes</em>?
          </h2>
          <p className="text-[var(--muted-foreground)] mb-10 max-w-md mx-auto">
            It takes less than a minute to start. Paste your URL above and get
            your report.
          </p>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center px-8 py-3.5 rounded-lg bg-[var(--ui-dark)] text-white font-semibold text-sm tracking-wide hover:bg-[var(--foreground)] transition-colors duration-300"
          >
            Try it now
          </a>
        </motion.div>
      </section>
    </main>
  );
}
