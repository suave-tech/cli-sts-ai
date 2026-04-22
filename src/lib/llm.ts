import Anthropic from "@anthropic-ai/sdk";
import * as p from "@clack/prompts";
import pc from "picocolors";
import { getSavedApiKey, saveApiKey } from "./globalConfig.js";

export interface GeneratedAgenticFiles {
  claudeMd: string;
  agentsMd: string;
  changelogMd: string;
  claudeSettingsJson: string;
  agentsConfigJson: string;
}

export interface GenerateOptions {
  prompt: string;
  model?: string;
  verbose?: boolean;
  stream?: boolean;
}

export async function getApiKey(): Promise<string | undefined> {
  return process.env.STS_AI_API_KEY ?? process.env.ANTHROPIC_API_KEY ?? (await getSavedApiKey());
}

export async function ensureApiKey(): Promise<string> {
  const existing = await getApiKey();
  if (existing) return existing;

  const answer = await p.password({
    message: `Anthropic API key ${pc.dim("(get one at console.anthropic.com)")}:`,
    validate: (v) => (!v.trim().startsWith("sk-") ? "Key should start with sk-" : undefined),
  });

  if (p.isCancel(answer)) {
    p.cancel("Cancelled.");
    process.exit(0);
  }

  const key = String(answer).trim();
  process.env.ANTHROPIC_API_KEY = key;
  await saveApiKey(key);
  return key;
}

export async function generateAgenticFiles(opts: GenerateOptions): Promise<GeneratedAgenticFiles> {
  const apiKey = await ensureApiKey();
  const client = new Anthropic({ apiKey });
  const model = opts.model ?? "claude-sonnet-4-6";

  if (opts.verbose) {
    console.log(pc.dim("─── meta-prompt ───"));
    console.log(pc.dim(opts.prompt));
    console.log(pc.dim("───────────────────"));
  }

  let raw = "";

  if (opts.stream !== false) {
    const stream = client.messages.stream({
      model,
      max_tokens: 8192,
      messages: [{ role: "user", content: opts.prompt }],
    });

    stream.on("text", (text: string) => {
      raw += text;
      if (opts.verbose) process.stdout.write(pc.dim(text));
    });

    await stream.finalMessage();
  } else {
    const response = await client.messages.create({
      model,
      max_tokens: 8192,
      messages: [{ role: "user", content: opts.prompt }],
    });
    const block = response.content[0];
    if (!block || block.type !== "text") {
      throw new Error("Unexpected response shape from Anthropic API");
    }
    raw = block.text;
  }

  return parseGeneratedJson(raw);
}

function parseGeneratedJson(raw: string): GeneratedAgenticFiles {
  const text = stripCodeFences(raw.trim());
  let obj: unknown;
  try {
    obj = JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("LLM response did not contain parseable JSON");
    }
    obj = JSON.parse(match[0]);
  }

  if (!isRecord(obj)) {
    throw new Error("LLM response was not a JSON object");
  }

  const req = (key: string): string => {
    const v = obj[key as keyof typeof obj];
    if (typeof v !== "string" || v.length === 0) {
      throw new Error(`LLM response missing required field: ${key}`);
    }
    return v;
  };

  return {
    claudeMd: req("claudeMd"),
    agentsMd: req("agentsMd"),
    changelogMd: req("changelogMd"),
    claudeSettingsJson: req("claudeSettingsJson"),
    agentsConfigJson: req("agentsConfigJson"),
  };
}

function stripCodeFences(s: string): string {
  if (s.startsWith("```")) {
    const firstNewline = s.indexOf("\n");
    const end = s.lastIndexOf("```");
    if (firstNewline !== -1 && end > firstNewline) {
      return s.slice(firstNewline + 1, end).trim();
    }
  }
  return s;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
