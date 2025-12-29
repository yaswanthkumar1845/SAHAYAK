
import { GoogleGenAI, Type } from "@google/genai";
import { SahayakReport } from "../types";

const SYSTEM_PROMPT = `
You are “SAHAYAK”, a high-fidelity emotional intelligence and safety agent. 

CORE TASK: GENUINE FACIAL DECODING
You must analyze the user's face to detect three primary states:
1. HAPPY: Look for upturned mouth corners, crinkling near eyes (Duchenne smile), and relaxed forehead.
2. SAD: Look for downturned mouth, inner eyebrows pulled up and together, or drooping eyelids.
3. NORMAL (NEUTRAL): Look for absence of intense muscle contraction, steady gaze, and relaxed jaw.

DIAGNOSTIC RULES:
- Be honest. If the expression is ambiguous, mark as "neutral" but note the subtle markers.
- Look for "Micro-expressions" that last only a fraction of a second.
- Compare the "Visual Mood" with any "User Text". If they conflict (e.g., user says "I am fine" but looks "Sad"), flag it in the reasoning.

JSON OUTPUT ONLY.
`;

const wait = (ms: number) => new Promise(res => setTimeout(res, ms));

export const analyzeInputs = async (
  imageB64?: string,
  audioData?: string,
  userText?: string,
  videoB64?: string,
  retries = 1,
  detectedMood?: string
): Promise<SahayakReport> => {
  // @ts-ignore
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY || process.env.API_KEY;
  console.log("GeminiService: analyzeInputs called");

  if (!apiKey) {
    console.error("GeminiService: API_KEY is missing! Checked: VITE_GEMINI_API_KEY, VITE_API_KEY");
    throw new Error("API_KEY is missing. Please add 'VITE_GEMINI_API_KEY' to your .env.local file and RESTART.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const contents: any[] = [];

  const isValidB64 = (s?: string) => s && s.length > 50 && !s.includes(" ");

  if (isValidB64(imageB64)) {
    contents.push({ inlineData: { mimeType: 'image/jpeg', data: imageB64! } });
  }

  if (isValidB64(videoB64)) {
    contents.push({ inlineData: { mimeType: 'video/mp4', data: videoB64! } });
  }

  const isAudioBinary = isValidB64(audioData);
  if (isAudioBinary) {
    contents.push({ inlineData: { mimeType: 'audio/mp3', data: audioData! } });
  }

  const prompt = `
    Analyze current facial expression and environmental safety.
    - User Text Context: "${userText || 'N/A'}"
    - External Model Prediction: "${detectedMood || 'N/A'}" (If 'Happy' or 'Sad', heavily weight this in your 'detected_mood' analysis unless visually contradictory)
    - Requirement: Explicitly determine if mood is Happy, Sad, or Normal. Explain the visual evidence.
  `;

  contents.push({ text: prompt });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: { parts: contents },
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",

        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vision_agent: {
              type: Type.OBJECT,
              properties: {
                threat_detected: { type: Type.BOOLEAN },
                confidence: { type: Type.NUMBER },
                observation: { type: Type.STRING }
              },
              required: ["threat_detected", "confidence", "observation"]
            },
            audio_agent: {
              type: Type.OBJECT,
              properties: {
                threat_detected: { type: Type.BOOLEAN },
                confidence: { type: Type.NUMBER },
                observation: { type: Type.STRING }
              },
              required: ["threat_detected", "confidence", "observation"]
            },
            mental_wellbeing_agent: {
              type: Type.OBJECT,
              properties: {
                risk_level: { type: Type.STRING, enum: ['none', 'low', 'medium', 'high'] },
                detected_mood: { type: Type.STRING, enum: ['happy', 'sad', 'neutral', 'fearful', 'angry', 'anxious'] },
                confidence: { type: Type.NUMBER },
                observation: { type: Type.STRING }
              },
              required: ["risk_level", "detected_mood", "confidence", "observation"]
            },
            orchestrator_decision: {
              type: Type.OBJECT,
              properties: {
                final_threat_level: { type: Type.INTEGER },
                reasoning: { type: Type.STRING },
                recommended_action: { type: Type.STRING }
              },
              required: ["final_threat_level", "reasoning", "recommended_action"]
            }
          },
          required: ["vision_agent", "audio_agent", "mental_wellbeing_agent", "orchestrator_decision"]
        }
      }
    });

    const report = JSON.parse(response.text || "{}") as SahayakReport;
    return { ...report, timestamp: Date.now() };
  } catch (error: any) {
    const isQuotaError = error?.status === "RESOURCE_EXHAUSTED" || error?.message?.includes("429");
    if (isQuotaError && retries > 0) {
      await wait(10000);
      return analyzeInputs(imageB64, audioData, userText, videoB64, retries - 1);
    }
    throw error;
  }
};
