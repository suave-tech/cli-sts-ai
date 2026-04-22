import fs from "node:fs/promises";
import path from "node:path";
import pc from "picocolors";
import { type AgenticFileSpec, loadConfig } from "../lib/config.js";

export interface AuditOptions {
  targetDir: string;
}

interface AuditResult {
  spec: AgenticFileSpec;
  present: boolean;
  absPath: string;
}

export async function runAudit(opts: AuditOptions): Promise<void> {
  const root = path.resolve(process.cwd(), opts.targetDir);
  const config = await loadConfig(root);

  const results: AuditResult[] = await Promise.all(
    config.agenticFiles.map(async (spec) => {
      const absPath = path.join(root, spec.path);
      const present = await matchesSpec(absPath, spec.type);
      return { spec, present, absPath };
    }),
  );

  const present = results.filter((r) => r.present).length;
  const total = results.length;
  const score = total === 0 ? 0 : Math.round((present / total) * 100);

  console.log();
  console.log(pc.bold(`  Audit: ${pc.cyan(path.relative(process.cwd(), root) || ".")}`));
  console.log(pc.dim(`  ${present}/${total} agentic files found (${score}% coverage)\n`));

  const pad = Math.max(...results.map((r) => r.spec.path.length));

  for (const r of results) {
    const icon = r.present ? pc.green("✓") : r.spec.required ? pc.red("✗") : pc.yellow("○");
    const pathCol = r.spec.path.padEnd(pad);
    const kind = pc.dim(`(${r.spec.type})`);
    const label = pc.dim(`— ${r.spec.label}`);
    console.log(`  ${icon} ${pathCol}  ${kind}  ${label}`);
  }

  console.log();
  const missingRequired = results.filter((r) => !r.present && r.spec.required);
  if (missingRequired.length > 0) {
    console.log(
      pc.yellow(
        `  Tip: run ${pc.bold("sts-ai setup")} to generate the ${missingRequired.length} missing required file(s).`,
      ),
    );
    process.exitCode = 1;
  } else {
    console.log(pc.green("  All required agentic files present."));
  }
  console.log();
}

async function matchesSpec(absPath: string, kind: "file" | "dir"): Promise<boolean> {
  try {
    const stat = await fs.stat(absPath);
    return kind === "dir" ? stat.isDirectory() : stat.isFile();
  } catch {
    return false;
  }
}
