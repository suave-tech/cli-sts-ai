import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

interface GlobalConfig {
  apiKey?: string;
}

const CONFIG_DIR = path.join(os.homedir(), ".sts-ai");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");

export async function readGlobalConfig(): Promise<GlobalConfig> {
  try {
    const raw = await fs.readFile(CONFIG_FILE, "utf8");
    return JSON.parse(raw) as GlobalConfig;
  } catch {
    return {};
  }
}

export async function writeGlobalConfig(data: GlobalConfig): Promise<void> {
  await fs.mkdir(CONFIG_DIR, { recursive: true });
  await fs.writeFile(CONFIG_FILE, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

export async function getSavedApiKey(): Promise<string | undefined> {
  const cfg = await readGlobalConfig();
  return cfg.apiKey;
}

export async function saveApiKey(key: string): Promise<void> {
  const existing = await readGlobalConfig();
  await writeGlobalConfig({ ...existing, apiKey: key });
}
