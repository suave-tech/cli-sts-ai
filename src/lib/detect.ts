import fs from "node:fs/promises";
import path from "node:path";

export interface DetectedProject {
  hasPackageJson: boolean;
  hasTsConfig: boolean;
  isTypeScript: boolean;
  packageManager: "pnpm" | "npm" | "yarn" | "unknown";
}

export async function detectProject(cwd: string): Promise<DetectedProject> {
  const [pkg, ts, pnpm, yarn] = await Promise.all([
    fileExists(path.join(cwd, "package.json")),
    fileExists(path.join(cwd, "tsconfig.json")),
    fileExists(path.join(cwd, "pnpm-lock.yaml")),
    fileExists(path.join(cwd, "yarn.lock")),
  ]);

  const hasAnyTs = ts || (await hasTsFiles(cwd));

  return {
    hasPackageJson: pkg,
    hasTsConfig: ts,
    isTypeScript: hasAnyTs,
    packageManager: pnpm ? "pnpm" : yarn ? "yarn" : pkg ? "npm" : "unknown",
  };
}

async function fileExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function hasTsFiles(cwd: string): Promise<boolean> {
  try {
    const entries = await fs.readdir(cwd, { withFileTypes: true });
    for (const e of entries) {
      if (e.isFile() && (e.name.endsWith(".ts") || e.name.endsWith(".tsx"))) return true;
    }
  } catch {}
  return false;
}
