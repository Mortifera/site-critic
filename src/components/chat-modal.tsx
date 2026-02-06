"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { ChatMessage, ChatMode } from "@/lib/types";
import { useLenis } from "@/components/smooth-scroll";
import { useByok } from "@/lib/byok-context";

const easeOutQuart = [0.25, 1, 0.5, 1] as const;

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string;
  mode: ChatMode;
  url: string;
  messages: ChatMessage[];
  setMessages: (messages: ChatMessage[]) => void;
}

export function ChatModal({
  isOpen,
  onClose,
  jobId,
  mode,
  url,
  messages,
  setMessages,
}: ChatModalProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lenis = useLenis();
  const { getKeyHeaders } = useByok();

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  // Pause Lenis smooth scrolling while modal is open
  useEffect(() => {
    if (isOpen) {
      lenis.stop();
      textareaRef.current?.focus();
    }
    return () => {
      lenis.start();
    };
  }, [isOpen, lenis]);

  // Cleanup abort controller on close
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleClose = useCallback(() => {
    abortControllerRef.current?.abort();
    onClose();
  }, [onClose]);

  // Escape to close
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        handleClose();
      }
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [isOpen, handleClose]);

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMessage: ChatMessage = { role: "user", content: trimmed };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getKeyHeaders() },
        body: JSON.stringify({
          jobId,
          mode,
          messages: newMessages,
        }),
        signal: controller.signal,
      });

      const data = await res.json();

      if (!res.ok) {
        setMessages([
          ...newMessages,
          {
            role: "assistant",
            content: `Error: ${data.error || "Something went wrong"}`,
          },
        ]);
        return;
      }

      setMessages([
        ...newMessages,
        { role: "assistant", content: data.message },
      ]);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "Error: Failed to get a response. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (!isOpen) return null;

  const title = mode === "video" ? "Chat with Video" : "Chat with Analysis";
  const placeholder =
    mode === "video"
      ? "Ask about what you see in the video..."
      : "Ask about the analysis findings...";
  const emptyText =
    mode === "video"
      ? "Ask questions about the walkthrough video — reference specific moments, elements, or interactions you want to explore."
      : "Dig deeper into the analysis — ask about specific scores, recommendations, or how to implement suggested changes.";

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Panel */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.97 }}
          transition={{ duration: 0.35, ease: easeOutQuart }}
          className="w-full max-w-[75vw] max-h-[calc(100vh-2rem)] rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-col pointer-events-auto"
          style={{ boxShadow: "0 20px 50px rgba(0,0,0,0.12)" }}
        >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <div className="min-w-0">
            <h2 className="font-serif text-lg font-semibold text-[var(--foreground)]">
              {title}
            </h2>
            <p className="text-xs text-[var(--muted-foreground)] font-mono truncate mt-0.5">
              {url}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="flex-shrink-0 ml-4 p-1.5 rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--foreground)]/5 transition-colors duration-200"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 && !loading && (
            <div className="flex items-center justify-center h-full">
              <p className="text-sm text-[var(--muted-foreground)] text-center max-w-sm leading-relaxed">
                {emptyText}
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[var(--ui-dark)] text-white rounded-2xl rounded-br-md"
                    : "bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] rounded-2xl rounded-bl-md whitespace-pre-wrap"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-[var(--background)] border border-[var(--border)] rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--muted-foreground)]/40 animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--muted-foreground)]/40 animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--muted-foreground)]/40 animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-[var(--border)] p-3">
          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={loading}
              rows={1}
              className="flex-1 bg-transparent text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)]/60 outline-none resize-none max-h-32 py-2 px-1"
              style={{ minHeight: "36px" }}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="flex-shrink-0 p-2 rounded-lg bg-[var(--ui-dark)] text-white hover:bg-[var(--foreground)] transition-colors duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
        </motion.div>
      </div>
    </>
  );
}
