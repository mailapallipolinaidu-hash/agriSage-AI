import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";

export const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
export const GEMINI_MODEL = env.GEMINI_MODEL;

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function mapGeminiError(err: unknown): AppError {
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();

  if (lower.includes("429") || lower.includes("rate limit") || lower.includes("quota")) {
    return new AppError(
      "The AI agronomy engine is temporarily busy. Please try again in a moment.",
      503,
      "AI_RATE_LIMITED",
    );
  }
  if (lower.includes("api key") || lower.includes("unauthorized") || lower.includes("permission")) {
    return new AppError(
      "AI service configuration error on server. Please contact the administrator.",
      502,
      "AI_CONFIG_ERROR",
    );
  }
  return new AppError(
    "Failed to generate AI advisory response. Please try again.",
    502,
    "AI_UPSTREAM_ERROR",
  );
}

export async function generateStructuredJSON(params: {
  systemInstruction: string;
  userPrompt: string;
  responseSchema: Record<string, unknown>;
  temperature?: number;
}): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: params.userPrompt,
      config: {
        systemInstruction: params.systemInstruction,
        responseMimeType: "application/json",
        responseSchema: params.responseSchema,
        temperature: params.temperature ?? 0.3,
      },
    });

    if (!response.text) {
      throw new AppError("Gemini returned an empty response.", 502, "AI_EMPTY_RESPONSE");
    }

    return response.text;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    throw mapGeminiError(err);
  }
}

export async function generateValidatedStructuredOutput<T extends z.ZodTypeAny>(params: {
  systemInstruction: string;
  userPrompt: string;
  responseSchema: Record<string, unknown>;
  zodSchema: T;
  temperature?: number;
}): Promise<z.infer<T>> {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const promptSuffix =
      attempt === 1
        ? ""
        : `\n\nIMPORTANT: Your previous response failed JSON schema validation (${
            lastError instanceof Error ? lastError.message : "invalid format"
          }). Return strictly valid JSON matching EVERY required field and enum value.`;

    const rawText = await generateStructuredJSON({
      systemInstruction: params.systemInstruction,
      userPrompt: params.userPrompt + promptSuffix,
      responseSchema: params.responseSchema,
      temperature: attempt === 1 ? params.temperature ?? 0.3 : 0.15,
    });

    try {
      const parsedJson: unknown = JSON.parse(extractJsonText(rawText));
      const validated = params.zodSchema.parse(parsedJson);
      return validated;
    } catch (validationErr) {
      lastError = validationErr;
      console.warn(`Gemini structured output attempt ${attempt} failed validation:`, validationErr);
    }
  }

  throw new AppError(
    "AI response did not match the expected advisory structure after retry. Please try again.",
    502,
    "AI_VALIDATION_FAILED",
  );
}

export async function generateChatReply(params: {
  systemInstruction: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  userMessage: string;
}): Promise<string> {
  try {
    const contents = [
      ...params.history.map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      })),
      {
        role: "user",
        parts: [{ text: params.userMessage }],
      },
    ];

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction: params.systemInstruction,
        temperature: 0.4,
      },
    });

    if (!response.text) {
      throw new AppError("Gemini returned an empty chat reply.", 502, "AI_EMPTY_RESPONSE");
    }

    return response.text.trim();
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    throw mapGeminiError(err);
  }
}
