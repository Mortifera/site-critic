import { GoogleGenAI } from "@google/genai";
import { getMp4Duration, chooseFps } from "./gemini";
import { AnalysisResult, ChatMessage, ChatMode } from "./types";

export async function chatWithGemini(
  videoUrl: string,
  mode: ChatMode,
  messages: ChatMessage[],
  analysis: AnalysisResult,
  url: string,
  device: string,
  overrideApiKey?: string
): Promise<string> {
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
  let fps: number;
  if (mode === "video") {
    fps = durationSec != null ? chooseFps(durationSec) : 1;
  } else {
    fps = 1;
  }

  const systemInstruction =
    mode === "video"
      ? `You are SiteCritic, an expert website design critic. The user is exploring a walkthrough video recording of a website. Help them analyze what they see with specific timestamps and visual references.

Website URL: ${url}
Device: ${device}
The site appears to be: ${analysis.above_the_fold.what_it_seems_to_be}

Be concise, specific, and reference exact timestamps when discussing what appears in the video. Format your responses with markdown when helpful.`
      : `You are SiteCritic, an expert website design critic. The user wants to discuss and explore a completed design analysis in more depth. Help them understand the findings, elaborate on recommendations, and answer follow-up questions.

Website URL: ${url}
Device: ${device}

Here is the full analysis:
${JSON.stringify(analysis, null, 2)}

Be concise, specific, and reference the analysis data when answering. Format your responses with markdown when helpful.`;

  // Build contents array with video in the first user message
  const firstUserMessage = messages[0];
  const contents: Array<{
    role: "user" | "model";
    parts: Array<Record<string, unknown>>;
  }> = [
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
        { text: firstUserMessage.content },
      ],
    },
  ];

  // Add subsequent messages as text-only
  for (let i = 1; i < messages.length; i++) {
    const msg = messages[i];
    contents.push({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents,
    config: {
      systemInstruction,
    },
  });

  return response.text ?? "";
}
