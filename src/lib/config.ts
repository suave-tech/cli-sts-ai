import fs from "node:fs/promises";
import path from "node:path";

export interface AgenticFileSpec {
  type: "file" | "dir";
  path: string;
  label: string;
  required?: boolean;
}

export interface StsAiConfig {
  agenticFiles: AgenticFileSpec[];
  model?: string;
  provider?: "anthropic";
}

export const DEFAULT_AGENTIC_FILES: AgenticFileSpec[] = [
  { type: "file", path: "CLAUDE.md", label: "Claude system prompt", required: true },
  { type: "file", path: "AGENTS.md", label: "Generic agents spec", required: true },
  { type: "file", path: "CHANGELOG.md", label: "Changelog", required: false },
  { type: "dir", path: ".claude", label: "Claude Code settings directory" },
  { type: "dir", path: ".agents", label: "Agents config directory" },
  { type: "dir", path: ".agent", label: "Alt agent directory" },
];

export const DEFAULT_CONFIG: StsAiConfig = {
  agenticFiles: DEFAULT_AGENTIC_FILES,
  provider: "anthropic",
  model: "claude-sonnet-4-6",
};

export async function loadConfig(cwd: string): Promise<StsAiConfig> {
  const configPath = path.join(cwd, ".sts-ai", "config.json");
  try {
    const raw = await fs.readFile(configPath, "utf8");
    const user = JSON.parse(raw) as Partial<StsAiConfig>;
    return {
      ...DEFAULT_CONFIG,
      ...user,
      agenticFiles: user.agenticFiles ?? DEFAULT_CONFIG.agenticFiles,
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}
