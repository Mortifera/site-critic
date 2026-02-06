import { GoogleGenerativeAI } from "@google/generative-ai";
import { AnalysisResult } from "./types";

const ANALYSIS_PROMPT = `You are SiteCritic, an expert website design critic for 2026. You have just watched a walkthrough recording (scroll-through video) of a website. Provide a thorough, actionable, design-focused critique.

Your critique MUST cover:

1. **Above the fold (0–5s):** What does a user think this site is about? What's unclear? CTA quality?
2. **Scrolling narrative:** Does each section earn attention? Information hierarchy? Pacing?
3. **Visual design:** Typography, spacing, imagery, layout, consistency, trust signals
4. **Motion quality:** Smoothness, restraint, coherence, scroll-linked storytelling, "premium feel"
5. **Micro-interactions:** Hover/focus/press states, affordances, delight vs distraction
6. **"Sound of 2026" suggestions:** Propose what audio micro-feedback would elevate perceived quality (and when to avoid it).
7. **Prioritized recommendations:** Impact, effort, exact changes, and "what good looks like"

Be CONCRETE and SPECIFIC. Reference exact timestamps. Provide actionable fixes, not vague opinions.

You MUST respond with ONLY valid JSON matching this exact schema (no markdown, no code fences, just raw JSON):

{
  "summary_bullets": ["string - 3-5 key takeaways"],
  "scores": {
    "clarity_above_fold": { "score": 1-10, "why": "string" },
    "visual_polish": { "score": 1-10, "why": "string" },
    "motion_system_quality": { "score": 1-10, "why": "string" },
    "scroll_narrative": { "score": 1-10, "why": "string" },
    "usability_affordances": { "score": 1-10, "why": "string" },
    "trust_and_credibility": { "score": 1-10, "why": "string" },
    "accessibility_basics": { "score": 1-10, "why": "string" },
    "perceived_performance_smoothness": { "score": 1-10, "why": "string" }
  },
  "above_the_fold": {
    "what_it_seems_to_be": "string",
    "what_is_unclear": ["string"],
    "recommendations": ["string"]
  },
  "timeline_notes": [
    {
      "t_start_sec": number,
      "t_end_sec": number,
      "what_user_sees": "string",
      "critique": "string",
      "recommendation": "string"
    }
  ],
  "motion_audit": {
    "what_works": ["string"],
    "what_hurts": ["string"],
    "recommendations": ["string"]
  },
  "micro_interactions": {
    "missing_states": ["string - e.g. hover, focus, pressed"],
    "recommendations": ["string"],
    "sound_of_2026_suggestions": ["string"]
  },
  "top_recommendations": [
    { "title": "string", "impact": "high|med|low", "effort": "low|med|high", "how": "string" }
  ],
  "quick_wins_60_min": ["string"]
}`;

export async function analyzeVideo(
  videoUrl: string
): Promise<AnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  // Download the video and upload via inline data
  const videoResponse = await fetch(videoUrl);
  if (!videoResponse.ok) {
    throw new Error(`Failed to fetch video: ${videoResponse.status}`);
  }

  const videoBuffer = await videoResponse.arrayBuffer();
  const videoBase64 = Buffer.from(videoBuffer).toString("base64");

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType: "video/mp4",
        data: videoBase64,
      },
    },
    { text: ANALYSIS_PROMPT },
  ]);

  const responseText = result.response.text();

  // Strip any markdown code fences if present
  const cleaned = responseText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const analysis: AnalysisResult = JSON.parse(cleaned);
  return analysis;
}
