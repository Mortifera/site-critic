"use client";

import { Component, ReactNode } from "react";
import { motion } from "framer-motion";
import { useByok } from "@/lib/byok-context";

interface Props {
  jobId: string;
  children: ReactNode;
  getKeyHeaders?: () => Record<string, string>;
}

interface State {
  hasError: boolean;
  isRetrying: boolean;
}

class ReportErrorBoundaryInner extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, isRetrying: false };
  }

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true };
  }

  handleRerun = async () => {
    this.setState({ isRetrying: true });
    const keyHeaders = this.props.getKeyHeaders?.() ?? {};

    try {
      const res = await fetch("/api/reanalyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...keyHeaders },
        body: JSON.stringify({ jobId: this.props.jobId }),
      });

      if (res.ok) {
        window.location.href = `/analyze?jobId=${this.props.jobId}`;
      } else {
        this.setState({ isRetrying: false });
      }
    } catch {
      this.setState({ isRetrying: false });
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center text-center py-16 px-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-[var(--foreground)]/5 flex items-center justify-center mb-4 text-[var(--muted-foreground)]">
            <svg
              className="w-8 h-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
          </div>
          <h3 className="font-serif text-xl font-semibold text-[var(--foreground)] mb-2">
            Report couldn&apos;t be displayed
          </h3>
          <p className="text-sm text-[var(--muted-foreground)] max-w-sm mb-6">
            The AI returned an unexpected format. Re-running the analysis
            usually fixes this.
          </p>
          <button
            onClick={this.handleRerun}
            disabled={this.state.isRetrying}
            className="px-6 py-2.5 rounded-lg bg-[var(--ui-dark)] text-white font-semibold text-sm transition-all duration-300 hover:bg-[var(--foreground)] active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {this.state.isRetrying ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Re-running...
              </span>
            ) : (
              "Re-run Analysis"
            )}
          </button>
        </motion.div>
      );
    }

    return this.props.children;
  }
}

export function ReportErrorBoundary({ jobId, children }: { jobId: string; children: ReactNode }) {
  const { getKeyHeaders } = useByok();
  return (
    <ReportErrorBoundaryInner jobId={jobId} getKeyHeaders={getKeyHeaders}>
      {children}
    </ReportErrorBoundaryInner>
  );
}
