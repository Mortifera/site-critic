# SiteCritic

<p align="center">
  <img src="public/images/readme-hero.png" alt="SiteCritic" width="720" />
</p>

AI-powered design feedback from a walkthrough recording of your website. Paste a URL, get a designer-grade critique in minutes.

SiteCritic generates a realistic scroll-through video of any website, then uses Gemini's video understanding to produce timestamped, actionable feedback on visual design, motion quality, UX, and narrative flow.

## How It Works

```
URL submitted ──> Urlbox records a scroll-through video (MP4)
                      │
                      ▼
              Gemini analyzes the video
                      │
                      ▼
              Structured critique returned
              (scores, timeline, recommendations)
```

1. **Record** — Urlbox renders the site as a scrolling video, mimicking a real user walkthrough
2. **Analyze** — Gemini watches the video and critiques design, motion, typography, UX, and narrative
3. **Report** — A structured report with scores, timestamped notes, and prioritized fixes

## Report Contents

- **Scorecard** — 8 dimensions scored 1–10 (clarity, visual polish, motion system, scroll narrative, usability, trust, accessibility, perceived performance)
- **Above-the-Fold Read** — What users think the site does in the first 5 seconds
- **Timeline Critique** — Timestamped observations tied to specific moments in the walkthrough
- **Motion & Micro-Interaction Audit** — What works, what hurts, missing interaction states
- **Top Recommendations** — Prioritized by impact and effort with specific instructions
- **60-Minute Quick Wins** — Changes you can ship today

## Getting Started

### Prerequisites

- Node.js 18+
- A [Urlbox](https://urlbox.com) API key (for video rendering)
- A [Gemini](https://ai.google.dev) API key (for video analysis)

### Setup

```bash
git clone https://github.com/your-username/site-critic.git
cd site-critic
npm install
```

Copy the example env file and fill in your keys:

```bash
cp .env.local.example .env.local
```

```
URLBOX_SECRET=your_urlbox_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack) |
| Language | TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| Database | SQLite via [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) |
| Video Capture | [Urlbox](https://urlbox.com) (sync render) |
| AI Analysis | [Gemini](https://ai.google.dev) (video understanding) |
| Animation | [Framer Motion](https://www.framer.com/motion/) |
| Validation | [Zod](https://zod.dev) |
| Notifications | [Sonner](https://sonner.emilkowal.dev) |

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing — URL input
│   ├── analyze/page.tsx            # Progress UI with polling
│   ├── report/[jobId]/page.tsx     # Full report
│   ├── api/
│   │   ├── analyze/route.ts        # POST — create job, run pipeline
│   │   └── report/[jobId]/route.ts # GET — serve report data
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── url-input.tsx               # URL input with validation
│   ├── progress-stepper.tsx        # 3-step progress indicator
│   ├── video-player.tsx            # Walkthrough video player
│   ├── scorecard.tsx               # 8-metric score grid
│   ├── timeline-list.tsx           # Timestamped critique notes
│   ├── recommendation-card.tsx     # Impact/effort tagged cards
│   ├── above-the-fold.tsx          # First-impression analysis
│   ├── motion-audit.tsx            # Motion & interaction audit
│   ├── quick-wins.tsx              # 60-minute quick wins
│   ├── empty-state.tsx             # Empty/error states
│   └── section.tsx                 # Reusable section wrapper
└── lib/
    ├── types.ts                    # TypeScript types & interfaces
    ├── db.ts                       # SQLite job persistence
    ├── urlbox.ts                   # Urlbox sync render API
    ├── gemini.ts                   # Gemini video analysis + prompt
    ├── validation.ts               # URL validation + SSRF protection
    └── actions.ts                  # Server actions
```

## Security

- URL validation restricted to `http`/`https` schemes
- SSRF protection blocks localhost, loopback, and private network ranges
- No user data stored beyond job records (URL + analysis JSON)

## License

[MIT](LICENSE)
