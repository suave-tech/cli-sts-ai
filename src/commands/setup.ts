import * as p from "@clack/prompts";
import pc from "picocolors";
import { ensureApiKey, getApiKey } from "../lib/llm.js";

export async function runSetup(): Promise<void> {
  p.intro(pc.bgMagenta(pc.black(" suave setup ")));

  const existing = await getApiKey();
  if (existing) {
    p.note(
      `Key already configured ${pc.dim("(~/.suave/config.json or env)")}`,
      pc.green("✓ Anthropic API key found"),
    );
  } else {
    await ensureApiKey();
    p.note(pc.dim("Saved to ~/.suave/config.json"), pc.green("✓ API key saved"));
  }

  console.log(
    [
      "",
      `  ${pc.bold("Available commands:")}`,
      "",
      `  ${pc.cyan("suave create")} ${pc.dim("[name]")}   Scaffold a new AI-ready project`,
      `  ${pc.cyan("suave audit")}  ${pc.dim("[path]")}   Check a directory for agentic files`,
      "",
    ].join("\n"),
  );

  p.outro(pc.green("Setup complete. You're ready to go."));
}
