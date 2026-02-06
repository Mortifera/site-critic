import { z } from "zod";

const BLOCKED_HOSTS = [
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "[::1]",
  "169.254.",
  "10.",
  "172.16.",
  "172.17.",
  "172.18.",
  "172.19.",
  "172.20.",
  "172.21.",
  "172.22.",
  "172.23.",
  "172.24.",
  "172.25.",
  "172.26.",
  "172.27.",
  "172.28.",
  "172.29.",
  "172.30.",
  "172.31.",
  "192.168.",
];

function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return BLOCKED_HOSTS.some(
    (blocked) => lower === blocked || lower.startsWith(blocked)
  );
}

export const analyzeSchema = z.object({
  url: z
    .string()
    .url("Please enter a valid URL")
    .refine((url) => {
      try {
        const parsed = new URL(url);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    }, "URL must use http or https")
    .refine((url) => {
      try {
        const parsed = new URL(url);
        return !isBlockedHost(parsed.hostname);
      } catch {
        return false;
      }
    }, "Cannot analyze local or private network addresses"),
  device: z.enum(["desktop", "mobile"]).default("desktop"),
  depth: z.enum(["quick", "deep"]).default("quick"),
});

export type AnalyzeInput = z.infer<typeof analyzeSchema>;
