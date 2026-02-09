"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  useSpring,
  useScroll,
} from "framer-motion";
import { toast } from "sonner";
import { UrlInput } from "@/components/url-input";
import { useByok } from "@/lib/byok-context";
import Image from "next/image";

/* ── Easings & Constants ────────────────────────────────── */
const easeOutQuart = [0.25, 1, 0.5, 1] as const;
// Viscous-fluid spring for hero glass mouse tilt (heavy, slow, luxurious)
const viscousSpring = { stiffness: 40, damping: 30, mass: 1 };
// Lighter spring for general parallax
const springConfig = { stiffness: 80, damping: 20, mass: 0.5 };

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

/* ── Clip-path reveal wrapper ───────────────────────────── */
function RevealUp({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={`reveal-clip ${className}`}>
      <motion.div
        initial={{ y: "100%" }}
        whileInView={{ y: "0%" }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, delay, ease: easeOutQuart }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ── Magnetic button wrapper ────────────────────────────── */
function MagneticButton({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 15 });
  const springY = useSpring(y, { stiffness: 200, damping: 15 });

  function handleMouse(e: React.MouseEvent) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * 0.15);
    y.set((e.clientY - cy) * 0.15);
  }
  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.button
      ref={ref}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.button>
  );
}

/* ── Proof Section — "See it in action" ─────────────────── */
function ProofSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const tiltX = useTransform(scrollYProgress, [0, 0.5, 1], [4, 0, -4]);

  return (
    <section ref={sectionRef} className="py-32 px-6 overflow-hidden">
      <div className="max-w-5xl mx-auto">
        <RevealUp className="text-center mb-16">
          <h2 className="font-serif text-[clamp(1.8rem,4vw,3.5rem)] font-bold tracking-[-0.03em] text-[var(--foreground)] mb-4">
            The proof is in the{" "}
            <em className="text-[var(--primary)] italic">pixels</em>.
          </h2>
          <p className="text-[var(--muted-foreground)] max-w-md mx-auto">
            Every critique comes with scores, timestamps, and actionable
            recommendations.
          </p>
        </RevealUp>

        <motion.div
          style={{ y: imageY, rotateX: tiltX, perspective: 1000 }}
          className="relative mx-auto max-w-4xl"
        >
          {/* Glass panel frame */}
          <div
            className="rounded-2xl overflow-hidden"
            style={{
              background: "rgba(255, 255, 255, 0.6)",
              backdropFilter: "blur(14px) saturate(180%)",
              WebkitBackdropFilter: "blur(14px) saturate(180%)",
              border: "1px solid rgba(255, 255, 255, 0.4)",
              boxShadow:
                "0 25px 60px rgba(0,0,0,0.1), 0 8px 32px rgba(31,38,135,0.06)",
              padding: "8px",
            }}
          >
            <Image
              src="/images/report-preview.png"
              alt="SiteCritic report preview"
              width={1200}
              height={700}
              className="w-full h-auto rounded-xl"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ── Main Page ──────────────────────────────────────────── */
export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { isByok, configLoaded, keys, promptForKeys, getKeyHeaders } =
    useByok();
  const pendingSubmission = useRef<{
    url: string;
    device: string;
    depth: string;
  } | null>(null);

  /* ── Mouse-tracking for parallax ── */
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);
  // Viscous spring for hero glass tilt (heavy, slow)
  const viscousX = useSpring(mouseX, viscousSpring);
  const viscousY = useSpring(mouseY, viscousSpring);

  // Hero glass 3D tilt via mouse (perspective)
  const glassRotateX = useTransform(viscousY, [-1, 1], [5, -5]);
  const glassRotateY = useTransform(viscousX, [-1, 1], [-5, 5]);

  // Background float parallax (very slow)
  const bgFloatX = useTransform(smoothX, [-1, 1], [-8, 8]);
  // Foreground float parallax (fast)
  const fgFloatX = useTransform(smoothX, [-1, 1], [15, -15]);

  // Rim light halo follows mouse
  const rimX = useTransform(smoothX, [-1, 1], [-30, 30]);
  const rimY = useTransform(smoothY, [-1, 1], [-20, 20]);

  /* ── Scroll-based parallax ── */
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // "The Scan" — glass drifts down, banks right, fades out
  const glassDriftY = useTransform(scrollYProgress, [0, 0.5], [0, 120]);
  const glassDriftX = useTransform(scrollYProgress, [0.5, 0.8], [0, 200]);
  const glassScale = useTransform(scrollYProgress, [0.5, 0.8], [1, 0.9]);
  const glassOpacity = useTransform(scrollYProgress, [0.7, 1], [1, 0]);

  // Background layer scroll
  const bgScrollY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  // Foreground layer scroll
  const fgScrollY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  // Track scroll to toggle glass visibility (perf)
  const [glassVisible, setGlassVisible] = useState(true);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setGlassVisible(v < 0.95);
  });

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      mouseX.set(nx);
      mouseY.set(ny);
    }
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  /* ── Submission logic ── */
  const doSubmit = useCallback(
    async (url: string, device: string, depth: string) => {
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
    },
    [getKeyHeaders, router]
  );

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
      {/* ═══════════════ HERO — CINEMATIC DEPTH ═══════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-[92vh] flex flex-col items-center justify-center px-6 overflow-hidden"
      >
        {/* Soft key-light overlay */}
        <div className="hero-light absolute inset-0 pointer-events-none" />

        {/* Layer 1 — Background depth elements (slow parallax, subtle blur) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 0.3 }}
          style={{ x: bgFloatX, y: bgScrollY }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Matte sphere — top-left */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[18%] left-[6%]"
          >
            <Image
              src="/images/float-sphere.png"
              alt=""
              width={120}
              height={120}
              className="w-[100px] h-auto opacity-40 blur-[6px] select-none"
            />
          </motion.div>
          {/* Golden ring — bottom-right */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1.5,
            }}
            className="absolute bottom-[22%] right-[8%]"
          >
            <Image
              src="/images/float-ring.png"
              alt=""
              width={100}
              height={100}
              className="w-[90px] h-auto opacity-40 blur-[5px] select-none"
            />
          </motion.div>
        </motion.div>

        {/* Layer 2 — Content (text behind glass for "sandwich" depth) */}
        <div className="relative z-[5] w-full max-w-3xl mx-auto text-center">
          {isByok && configLoaded && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: easeOutQuart }}
              className="mb-4"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
                Open Source Version
              </span>
            </motion.div>
          )}

          {/* Headline — clip-path reveal + editorial tracking */}
          <div className="reveal-clip mb-6">
            <motion.h1
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.9, ease: easeOutQuart }}
              className="font-serif text-[clamp(2.5rem,7vw,6rem)] leading-[1.02] font-bold tracking-[-0.035em] text-[var(--foreground)]"
            >
              Get a designer-grade{" "}
              <em className="text-[var(--primary)] not-italic font-bold italic">
                critique
              </em>{" "}
              of any website.
            </motion.h1>
          </div>

          <div className="reveal-clip mb-12">
            <motion.p
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.7, delay: 0.15, ease: easeOutQuart }}
              className="text-lg md:text-xl text-[var(--muted-foreground)] max-w-lg mx-auto leading-relaxed"
            >
              Paste a URL. Our AI records a walkthrough, then delivers
              timestamped, scored, actionable feedback.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: easeOutQuart }}
          >
            <UrlInput onSubmit={handleSubmit} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* Layer 3 — Hero Glass (sharp, overlaps text, "The Scan" scroll behavior) */}
        {glassVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, delay: 0.4, ease: easeOutQuart }}
            style={{
              x: glassDriftX,
              y: glassDriftY,
              scale: glassScale,
              opacity: glassOpacity,
              rotateX: glassRotateX,
              rotateY: glassRotateY,
              perspective: 800,
            }}
            className="absolute z-10 top-[12%] right-[5%] md:right-[8%] pointer-events-none"
          >
            {/* Rim light halo (gold glow behind glass) */}
            <motion.div
              style={{ x: rimX, y: rimY }}
              className="absolute inset-0 -z-10 scale-125"
            >
              <div
                className="w-full h-full rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(197,160,89,0.08) 0%, transparent 70%)",
                }}
              />
            </motion.div>
            {/* Contact shadow */}
            <div className="contact-shadow absolute -bottom-6 left-1/2 -translate-x-1/2 w-[70%] h-[20px] opacity-15" />
            {/* Sine wave bob */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Image
                src="/images/hero-glass.png"
                alt=""
                width={480}
                height={320}
                className="w-[min(380px,45vw)] h-auto select-none drop-shadow-[0_0_20px_rgba(197,160,89,0.3)]"
                style={{
                  filter:
                    "drop-shadow(0 0 20px rgba(197,160,89,0.3)) drop-shadow(0 12px 40px rgba(0,0,0,0.1))",
                }}
                priority
              />
            </motion.div>
          </motion.div>
        )}

        {/* Layer 4 — Foreground depth elements (fast parallax, heavy blur) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 0.7 }}
          style={{ x: fgFloatX, y: fgScrollY }}
          className="absolute inset-0 pointer-events-none z-[15]"
        >
          {/* Score badge — top-right area */}
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5,
            }}
            className="absolute top-[25%] left-[3%] md:left-[10%]"
          >
            <Image
              src="/images/float-score.png"
              alt=""
              width={100}
              height={100}
              className="w-[70px] md:w-[90px] h-auto opacity-30 blur-[12px] select-none"
            />
          </motion.div>
          {/* Chart fragment — bottom-left area */}
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
            className="absolute bottom-[15%] right-[3%] md:right-[12%]"
          >
            <Image
              src="/images/float-chart.png"
              alt=""
              width={100}
              height={100}
              className="w-[65px] md:w-[85px] h-auto opacity-30 blur-[10px] select-none"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════ NARRATIVE — EDITORIAL SCROLL ═══════════════ */}
      <section className="py-36 px-6">
        <div className="max-w-3xl mx-auto">
          <RevealUp>
            <p className="font-serif text-[clamp(1.5rem,4vw,3rem)] leading-[1.25] tracking-[-0.025em] text-[var(--foreground)]">
              Most design feedback is{" "}
              <span className="text-[var(--muted-foreground)]">vague</span>.{" "}
              Ours is{" "}
              <em className="text-[var(--primary)]">timestamped</em>,{" "}
              <em className="text-[var(--primary)]">scored</em>, and{" "}
              <em className="text-[var(--primary)]">specific</em> — like having
              a senior designer review every scroll, every transition, every
              pixel.
            </p>
          </RevealUp>
        </div>
      </section>

      {/* ═══════════════ STEPS — STAGGERED REVEALS ═══════════════ */}
      <section className="py-24 px-6">
        <RevealUp className="text-center mb-20">
          <h2 className="font-serif text-[clamp(1.8rem,3.5vw,3rem)] font-bold tracking-[-0.03em] text-[var(--foreground)] mb-4">
            How it works
          </h2>
          <p className="text-[var(--muted-foreground)] max-w-md mx-auto">
            Three steps. One URL. A complete design audit.
          </p>
        </RevealUp>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {STEPS.map((step, i) => (
            <RevealUp key={step.title} delay={i * 0.12}>
              <div className="text-center">
                <div
                  className="relative w-full aspect-[16/10] mb-8 rounded-xl overflow-hidden bg-[var(--card)] border border-[var(--border)]"
                  style={{ boxShadow: "0 8px 30px rgba(0,0,0,0.04)" }}
                >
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
                <h3 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[var(--foreground)] mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed max-w-xs mx-auto">
                  {step.description}
                </p>
              </div>
            </RevealUp>
          ))}
        </div>
      </section>

      {/* ═══════════════ PROOF — SEE IT IN ACTION ═══════════════ */}
      <ProofSection />

      {/* ═══════════════ WHAT YOU GET — GRID ═══════════════ */}
      <section className="py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <RevealUp className="text-center mb-16">
            <h2 className="font-serif text-[clamp(1.8rem,3.5vw,3rem)] font-bold tracking-[-0.03em] text-[var(--foreground)] mb-4">
              What you get
            </h2>
          </RevealUp>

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
              <RevealUp key={item.label} delay={i * 0.06}>
                <div
                  className="p-6 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:bg-[var(--card-hover)] transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
                  style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.03)" }}
                >
                  <h3 className="font-serif text-lg font-semibold tracking-[-0.01em] text-[var(--foreground)] mb-1">
                    {item.label}
                  </h3>
                  <p className="text-sm text-[var(--muted-foreground)]">
                    {item.desc}
                  </p>
                </div>
              </RevealUp>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA — MAGNETIC BUTTON + SHINE ═══════════════ */}
      <section className="py-32 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <RevealUp>
            <h2 className="font-serif text-[clamp(1.8rem,4vw,3.5rem)] font-bold tracking-[-0.03em] text-[var(--foreground)] mb-6">
              Ready to see your site through{" "}
              <em className="text-[var(--primary)]">fresh eyes</em>?
            </h2>
          </RevealUp>
          <RevealUp delay={0.1}>
            <p className="text-[var(--muted-foreground)] mb-10 max-w-md mx-auto">
              It takes less than a minute to start. Paste your URL above and get
              your report.
            </p>
          </RevealUp>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <MagneticButton
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="shine-btn inline-flex items-center px-8 py-3.5 rounded-lg bg-[var(--ui-dark)] text-white font-semibold text-sm tracking-wide hover:bg-[var(--foreground)] transition-colors duration-300 cursor-pointer"
            >
              Try it now
            </MagneticButton>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
