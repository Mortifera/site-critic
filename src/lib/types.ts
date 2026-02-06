export type JobStatus =
  | "pending"
  | "recording"
  | "analyzing"
  | "complete"
  | "failed";

export type Device = "desktop" | "mobile";
export type Depth = "quick" | "deep";
export type Impact = "high" | "med" | "low";
export type Effort = "low" | "med" | "high";

export interface Job {
  id: string;
  url: string;
  device: Device;
  depth: Depth;
  status: JobStatus;
  video_url: string | null;
  analysis: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScoreDimension {
  score: number;
  why: string;
}

export interface TimelineNote {
  t_start_sec: number;
  t_end_sec: number;
  what_user_sees: string;
  critique: string;
  recommendation: string;
}

export interface Recommendation {
  title: string;
  impact: Impact;
  effort: Effort;
  how: string;
}

export interface AnalysisResult {
  summary_bullets: string[];
  scores: {
    clarity_above_fold: ScoreDimension;
    visual_polish: ScoreDimension;
    motion_system_quality: ScoreDimension;
    scroll_narrative: ScoreDimension;
    usability_affordances: ScoreDimension;
    trust_and_credibility: ScoreDimension;
    accessibility_basics: ScoreDimension;
    perceived_performance_smoothness: ScoreDimension;
  };
  above_the_fold: {
    what_it_seems_to_be: string;
    what_is_unclear: string[];
    recommendations: string[];
  };
  timeline_notes: TimelineNote[];
  motion_audit: {
    what_works: string[];
    what_hurts: string[];
    recommendations: string[];
  };
  micro_interactions: {
    missing_states: string[];
    recommendations: string[];
    sound_of_2026_suggestions: string[];
  };
  top_recommendations: Recommendation[];
  quick_wins_60_min: string[];
}

export interface AnalyzeRequest {
  url: string;
  device?: Device;
  depth?: Depth;
}

export type ChatMode = "video" | "analysis";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
