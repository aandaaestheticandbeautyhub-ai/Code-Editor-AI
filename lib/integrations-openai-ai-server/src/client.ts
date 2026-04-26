import OpenAI from "openai";

const apiKey =
  process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || undefined;

if (!apiKey) {
  throw new Error(
    "Missing OpenAI API key. Set OPENAI_API_KEY (production) or AI_INTEGRATIONS_OPENAI_API_KEY (Replit dev).",
  );
}

export const openai = new OpenAI({
  apiKey,
  baseURL,
});
