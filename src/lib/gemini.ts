import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "./types";

const scoreDimension = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER, description: "Score from 1-10" },
    why: { type: Type.STRING, description: "Brief explanation for the score" },
  },
  required: ["score", "why"],
} as const;

const analysisJsonSchema = {
  type: Type.OBJECT,
  properties: {
    summary_bullets: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3-5 key takeaways",
    },
    scores: {
      type: Type.OBJECT,
      properties: {
        clarity_above_fold: scoreDimension,
        visual_polish: scoreDimension,
        motion_system_quality: scoreDimension,
        scroll_narrative: scoreDimension,
        usability_affordances: scoreDimension,
        trust_and_credibility: scoreDimension,
        accessibility_basics: scoreDimension,
        perceived_performance_smoothness: scoreDimension,
      },
      required: [
        "clarity_above_fold",
        "visual_polish",
        "motion_system_quality",
        "scroll_narrative",
        "usability_affordances",
        "trust_and_credibility",
        "accessibility_basics",
        "perceived_performance_smoothness",
      ],
    },
    above_the_fold: {
      type: Type.OBJECT,
      properties: {
        what_it_seems_to_be: { type: Type.STRING },
        what_is_unclear: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        recommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ["what_it_seems_to_be", "what_is_unclear", "recommendations"],
    },
    timeline_notes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          t_start_sec: { type: Type.NUMBER },
          t_end_sec: { type: Type.NUMBER },
          what_user_sees: { type: Type.STRING },
          critique: { type: Type.STRING },
          recommendation: { type: Type.STRING },
        },
        required: [
          "t_start_sec",
          "t_end_sec",
          "what_user_sees",
          "critique",
          "recommendation",
        ],
      },
    },
    motion_audit: {
      type: Type.OBJECT,
      properties: {
        what_works: { type: Type.ARRAY, items: { type: Type.STRING } },
        what_hurts: { type: Type.ARRAY, items: { type: Type.STRING } },
        recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["what_works", "what_hurts", "recommendations"],
    },
    micro_interactions: {
      type: Type.OBJECT,
      properties: {
        missing_states: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Missing interaction states, e.g. hover, focus, pressed",
        },
        recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
        sound_of_2026_suggestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "missing_states",
        "recommendations",
        "sound_of_2026_suggestions",
      ],
    },
    top_recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          impact: { type: Type.STRING, enum: ["high", "med", "low"] },
          effort: { type: Type.STRING, enum: ["low", "med", "high"] },
          how: { type: Type.STRING },
        },
        required: ["title", "impact", "effort", "how"],
      },
    },
    quick_wins_60_min: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    "summary_bullets",
    "scores",
    "above_the_fold",
    "timeline_notes",
    "motion_audit",
    "micro_interactions",
    "top_recommendations",
    "quick_wins_60_min",
  ],
} as const;

/**
 * Parse MP4 moov/mvhd atom to extract video duration in seconds.
 * Returns null if the duration cannot be determined.
 */
export function getMp4Duration(buffer: ArrayBuffer): number | null {
  const view = new DataView(buffer);
  const len = view.byteLength;

  function findAtom(start: number, end: number, type: string): { offset: number; size: number } | null {
    let pos = start;
    while (pos + 8 <= end) {
      const size = view.getUint32(pos);
      const name = String.fromCharCode(
        view.getUint8(pos + 4),
        view.getUint8(pos + 5),
        view.getUint8(pos + 6),
        view.getUint8(pos + 7)
      );
      if (size < 8) return null;
      if (name === type) return { offset: pos, size };
      pos += size;
    }
    return null;
  }

  const moov = findAtom(0, len, "moov");
  if (!moov) return null;

  // mvhd is a direct child of moov; children start at moov.offset + 8
  const mvhd = findAtom(moov.offset + 8, moov.offset + moov.size, "mvhd");
  if (!mvhd) return null;

  const version = view.getUint8(mvhd.offset + 8);
  let timescale: number;
  let duration: number;

  if (version === 0) {
    // version 0: 4-byte fields — skip version(1) + flags(3) + creation(4) + modification(4)
    timescale = view.getUint32(mvhd.offset + 20);
    duration = view.getUint32(mvhd.offset + 24);
  } else {
    // version 1: 8-byte time fields — skip version(1) + flags(3) + creation(8) + modification(8)
    timescale = view.getUint32(mvhd.offset + 28);
    // duration is 8 bytes but we only read the lower 32 bits (fine for videos under ~136 years)
    duration = view.getUint32(mvhd.offset + 36);
  }

  if (timescale === 0) return null;
  return duration / timescale;
}

/**
 * Choose FPS for Gemini based on video duration using piecewise linear interpolation:
 *   0–20s   → 24 fps (maximum detail)
 *   20–30s  → 24 → 15 fps
 *   30–60s  → 15 → 5 fps
 *   60–100s → 5 → 1 fps
 *   100s+   → 1 fps (floor)
 */
export function chooseFps(durationSec: number): number {
  const d = durationSec;
  if (d <= 20) return 24;
  if (d <= 30) return Math.round(24 - 0.9 * (d - 20));
  if (d <= 60) return Math.round(15 - (10 / 30) * (d - 30));
  if (d <= 100) return Math.round(5 - 0.1 * (d - 60));
  return 1;
}

const ANALYSIS_PROMPT = `You are SiteCritic, an expert website design critic for 2026. You have just watched a walkthrough recording (scroll-through video) of a website. Provide a thorough, actionable, design-focused critique.

Your critique MUST cover:

1. **Above the fold (0–5s):** What does a user think this site is about? What's unclear? CTA quality?
2. **Scrolling narrative:** Does each section earn attention? Information hierarchy? Pacing?
3. **Visual design:** Typography, spacing, imagery, layout, consistency, trust signals
4. **Motion quality:** Smoothness, restraint, coherence, scroll-linked storytelling, "premium feel"
5. **Micro-interactions:** Hover/focus/press states, affordances, delight vs distraction
6. **"Sound of 2026" suggestions:** Propose what audio micro-feedback would elevate perceived quality (and when to avoid it).
7. **Prioritized recommendations:** Impact, effort, exact changes, and "what good looks like"

Be CONCRETE and SPECIFIC. Reference exact timestamps. Provide actionable fixes, not vague opinions.`;

export async function analyzeVideo(
  videoUrl: string,
  overrideApiKey?: string
): Promise<AnalysisResult> {
  const apiKey = overrideApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

  const ai = new GoogleGenAI({ apiKey });

  const videoResponse = await fetch(videoUrl);
  if (!videoResponse.ok) {
    throw new Error(`Failed to fetch video: ${videoResponse.status}`);
  }

  const videoBuffer = await videoResponse.arrayBuffer();
  const videoBase64 = Buffer.from(videoBuffer).toString("base64");

  const durationSec = getMp4Duration(videoBuffer);
  if (durationSec != null && durationSec >= 120) {
    throw new Error("Video too long (over 2 minutes). Please try a shorter page.");
  }
  const fps = durationSec != null ? chooseFps(durationSec) : 1;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: "video/mp4",
              data: videoBase64,
            },
            videoMetadata: { fps },
          },
          { text: ANALYSIS_PROMPT },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: analysisJsonSchema,
    },
  });

  const analysis: AnalysisResult = JSON.parse(response.text!);
  return analysis;
}
