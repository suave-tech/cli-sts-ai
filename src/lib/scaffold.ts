import fs from "node:fs/promises";
import path from "node:path";
import pc from "picocolors";

export interface WritePlanEntry {
  targetPath: string;
  contents: string;
  kind: "file";
}

export interface WritePlan {
  root: string;
  entries: WritePlanEntry[];
}

export interface WriteOptions {
  dryRun?: boolean;
  overwrite?: boolean;
}

export async function applyPlan(plan: WritePlan, opts: WriteOptions = {}): Promise<string[]> {
  const written: string[] = [];

  for (const entry of plan.entries) {
    const abs = path.resolve(plan.root, entry.targetPath);
    const rel = path.relative(plan.root, abs) || entry.targetPath;

    if (opts.dryRun) {
      console.log(`  ${pc.yellow("[dry-run]")} would write ${pc.cyan(rel)}`);
      continue;
    }

    const exists = await pathExists(abs);
    if (exists && !opts.overwrite) {
      console.log(`  ${pc.yellow("↷")} skip ${pc.cyan(rel)} (already exists)`);
      continue;
    }

    await fs.mkdir(path.dirname(abs), { recursive: true });
    await fs.writeFile(abs, entry.contents, "utf8");
    console.log(`  ${pc.green("✓")} wrote ${pc.cyan(rel)}`);
    written.push(rel);
  }

  return written;
}

export async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

export async function ensureDir(p: string): Promise<void> {
  await fs.mkdir(p, { recursive: true });
}
