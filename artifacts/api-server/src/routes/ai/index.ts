import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  FixCodeBody,
  ExplainCodeBody,
  ChatWithAiBody,
  GenerateProjectBody,
  FixCodeResponse,
  ExplainCodeResponse,
  ChatWithAiResponse,
  GenerateProjectResponse,
} from "@workspace/api-zod";
import { requireAuth, type AuthedRequest } from "../../middlewares/auth";
import { logAiRequest } from "../../lib/db";

const router: IRouter = Router();

router.use("/ai", requireAuth);

const MODEL = "gpt-5.4";
const MAX_TOKENS = 8192;

router.post("/ai/fix", async (req: AuthedRequest, res): Promise<void> => {
  if (req.clerkUserId) await logAiRequest(req.clerkUserId, "fix");
  const parsed = FixCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { code, language, instruction } = parsed.data;

  const systemPrompt = `You are an expert ${language} developer. The user will give you code that may contain bugs, syntax errors, or logical issues. Fix the code and return the corrected version. Respond strictly with valid JSON in this exact shape: {"fixedCode": "<full corrected code as a single string>", "explanation": "<short, friendly summary of what you changed and why, in plain English>"}. Do not wrap the JSON in markdown fences. Do not include any extra text outside the JSON object.`;

  const userPrompt = instruction
    ? `Fix this ${language} code. Additional instruction: ${instruction}\n\nCode:\n${code}`
    : `Fix this ${language} code:\n\n${code}`;

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      max_completion_tokens: MAX_TOKENS,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    const data = JSON.parse(content) as {
      fixedCode?: string;
      explanation?: string;
    };

    const result = FixCodeResponse.parse({
      fixedCode: data.fixedCode ?? code,
      explanation: data.explanation ?? "No changes were necessary.",
    });
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error fixing code");
    res.status(500).json({ error: "Failed to fix code" });
  }
});

router.post("/ai/explain", async (req: AuthedRequest, res): Promise<void> => {
  if (req.clerkUserId) await logAiRequest(req.clerkUserId, "explain");
  const parsed = ExplainCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { code, language, beginnerMode } = parsed.data;

  const audience = beginnerMode
    ? "a complete beginner who has never coded before. Use plain English, short sentences, and a friendly tone. Avoid jargon."
    : "a developer who knows the basics. Be concise but complete.";

  const systemPrompt = `You explain code clearly. Audience: ${audience} Use markdown formatting (headings, bullet points, inline code) where it helps readability.`;

  const userPrompt = `Explain this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``;

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      max_completion_tokens: MAX_TOKENS,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const explanation =
      response.choices[0]?.message?.content?.trim() ??
      "I could not generate an explanation for this code.";

    res.json(ExplainCodeResponse.parse({ explanation }));
  } catch (err) {
    req.log.error({ err }, "Error explaining code");
    res.status(500).json({ error: "Failed to explain code" });
  }
});

router.post("/ai/chat", async (req: AuthedRequest, res): Promise<void> => {
  if (req.clerkUserId) await logAiRequest(req.clerkUserId, "chat");
  const parsed = ChatWithAiBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { messages, code, language } = parsed.data;

  const systemPrompt = `You are CodePilot AI, a friendly and patient pair-programmer for beginners. You help users write, fix, and understand code. Keep answers focused and use markdown when it improves clarity (code blocks for code, lists for steps).${
    code
      ? ` The user is currently editing this ${language ?? "code"} file:\n\n\`\`\`${language ?? ""}\n${code}\n\`\`\``
      : ""
  }`;

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      max_completion_tokens: MAX_TOKENS,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ],
    });

    const reply =
      response.choices[0]?.message?.content?.trim() ??
      "Sorry, I had trouble responding. Please try again.";

    res.json(ChatWithAiResponse.parse({ reply }));
  } catch (err) {
    req.log.error({ err }, "Error in chat");
    res.status(500).json({ error: "Failed to chat" });
  }
});

router.post("/ai/generate-project", async (req: AuthedRequest, res): Promise<void> => {
  if (req.clerkUserId) await logAiRequest(req.clerkUserId, "generate-project");
  const parsed = GenerateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { prompt } = parsed.data;

  const systemPrompt = `You are a senior full-stack developer who builds small, complete, runnable web projects from a single prompt. You will respond with strictly valid JSON in this shape:
{
  "name": "<short project name>",
  "description": "<one sentence description>",
  "files": [
    { "path": "<relative path like index.html or src/app.js>", "content": "<full file contents as one string>", "language": "<one of: html, css, javascript, typescript, python, json, markdown, plaintext>" }
  ]
}
Rules:
- Generate between 2 and 8 files. Keep the project small but useful.
- Prefer plain HTML/CSS/JavaScript unless the prompt clearly demands another stack.
- Always include an entry point (index.html for web, main.py for Python, README.md is encouraged).
- Each file's content must be the full source — no placeholders, no "...".
- Do not wrap the JSON in markdown fences. Do not include text outside the JSON object.`;

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      max_completion_tokens: MAX_TOKENS,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Build the following project:\n\n${prompt}` },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    const data = JSON.parse(content) as {
      name?: string;
      description?: string;
      files?: Array<{ path?: string; content?: string; language?: string }>;
    };

    const files = (data.files ?? [])
      .filter(
        (f): f is { path: string; content: string; language?: string } =>
          typeof f.path === "string" && typeof f.content === "string",
      )
      .map((f) => ({
        path: f.path,
        content: f.content,
        language: f.language ?? "plaintext",
      }));

    if (files.length === 0) {
      res.status(500).json({
        error:
          "The AI did not return any files. Please try a more specific prompt.",
      });
      return;
    }

    const result = GenerateProjectResponse.parse({
      name: data.name ?? "Generated Project",
      description: data.description ?? "An AI-generated project.",
      files,
    });
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error generating project");
    res.status(500).json({ error: "Failed to generate project" });
  }
});

export default router;
