# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server (Turbopack)
npm run build      # Production build
npm run lint       # ESLint
npm start          # Start production server
```

## Architecture

SiteCritic is a Next.js 16 App Router application that generates AI design critiques of websites. The flow is:

1. User submits a URL on `/`
2. `POST /api/analyze` creates a job in SQLite, then fires-and-forgets a background pipeline: Urlbox sync render (URL → MP4 video) → Gemini structured analysis (video → JSON critique)
3. `/analyze?jobId=...` polls `GET /api/report/:jobId` every 3 seconds for status updates
4. `/report/:jobId` displays the completed analysis with video player, scorecard, timeline, and recommendations

### Fire-and-Forget Pattern

The `/api/analyze` route returns `{ jobId }` immediately. The `processJob()` async function runs in the background, updating job status in SQLite as it progresses through stages: `pending` → `recording` → `analyzing` → `complete` (or `failed`). The client discovers status changes via polling.

### External Services

- **Urlbox** (`src/lib/urlbox.ts`): Sync call to `/v1/render/sync` returns a `renderUrl` for the MP4 walkthrough video. No webhooks.
- **Gemini** (`src/lib/gemini.ts`): Uses `@google/genai` SDK with `gemini-3-pro-preview`. Video sent as base64 inline data. Response schema enforced via `responseSchema` + `responseMimeType: "application/json"` — the schema in `gemini.ts` must stay in sync with the `AnalysisResult` type in `types.ts`.

### Re-analysis

`POST /api/reanalyze` re-runs only the Gemini step on an existing video. Used by the `ReportErrorBoundary` when malformed analysis causes a render crash.

## Key Conventions

- **API routes** for external-facing endpoints (analyze, reanalyze, report). Server actions (`src/lib/actions.ts`) only for internal use.
- **All pages are `"use client"`** — they use hooks, framer-motion, and client-side data fetching.
- **Light premium theme via CSS custom properties** in `globals.css`: `--background` (cream #F2F0E9), `--card` (white), `--primary` (gold #C5A059), `--foreground` (charcoal #2C2C2B), `--muted-foreground`, `--score-positive` (green), `--score-negative` (oxblood), `--score-medium` (amber), `--ui-dark` (slate #333). Components reference these directly in Tailwind classes (e.g. `bg-[var(--card)]`).
- **Typography**: Playfair Display (serif, headings via `font-serif` class), DM Sans (sans-serif, body/UI via `font-sans`), Geist Mono (code/timestamps). Loaded via `next/font/google` in `layout.tsx`.
- **Shared layout components**: `Header` (sticky, backdrop-blur, pill-shaped logo) and `Footer` (decorative emblem, credits) are rendered in `layout.tsx` on all pages. Pages use `pt-[60px]` to offset below the fixed header.
- **Lenis smooth scrolling** via `SmoothScroll` wrapper in `layout.tsx`. Premium easing: cubic-bezier(0.25, 1, 0.5, 1) ("Ease Out Quart") on all Framer Motion animations.
- **SQLite** via better-sqlite3 singleton in `src/lib/db.ts`. DB at `data/sitecritic.db` (gitignored). `serverExternalPackages: ["better-sqlite3"]` in `next.config.ts` is required.
- **Validation** in `src/lib/validation.ts` includes SSRF protection blocking localhost and private ranges.
- **Framer Motion** for entrance animations and scroll-triggered reveals (`whileInView`). `prefers-reduced-motion` respected globally in CSS.

## Environment Variables

```
URLBOX_SECRET      # Urlbox API secret key
GEMINI_API_KEY     # Google Gemini API key
```
