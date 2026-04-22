import fs from "node:fs/promises";
import path from "node:path";
import * as p from "@clack/prompts";
import pc from "picocolors";
import { loadConfig } from "../lib/config.js";
import { detectProject } from "../lib/detect.js";
import { generateAgenticFiles } from "../lib/llm.js";
import { buildMetaPrompt } from "../lib/prompts.js";
import { type WritePlan, type WritePlanEntry, applyPlan, ensureDir } from "../lib/scaffold.js";
import { buildTypeScaffold } from "../templates/typescript.js";

export interface CreateOptions {
  name: string | undefined;
  verbose: boolean;
  yes: boolean;
  dryRun: boolean;
}

export async function runCreate(opts: CreateOptions): Promise<void> {
  let name = opts.name;

  if (!name) {
    if (opts.yes) throw new Error("Directory name is required with --yes.");
    const answer = await p.text({
      message: "Project name:",
      placeholder: "my-project",
      validate: (v) => (v.trim().length === 0 ? "Name is required." : undefined),
    });
    if (p.isCancel(answer)) {
      p.cancel("Cancelled.");
      process.exit(0);
    }
    name = String(answer).trim();
  }

  const root = path.resolve(process.cwd(), name);
  const exists = await pathExists(root);
  if (exists) {
    const entries = await fs.readdir(root).catch(() => [] as string[]);
    if (entries.length > 0) throw new Error(`${pc.cyan(name)} already exists and is not empty.`);
  } else if (!opts.dryRun) {
    await fs.mkdir(root, { recursive: true });
  }

  const config = await loadConfig(root);
  const detected = await detectProject(root);

  p.intro(pc.bgMagenta(pc.black(` Creating ${name} `)));

  console.log(
    [
      "",
      `  ${pc.bold("What sts-ai will generate:")}`,
      `  ${pc.green("→")} ${pc.cyan("CLAUDE.md")}             System prompt for Claude Code`,
      `  ${pc.green("→")} ${pc.cyan("AGENTS.md")}             Provider-agnostic agent spec`,
      `  ${pc.green("→")} ${pc.cyan("CHANGELOG.md")}          Changelog scaffold`,
      `  ${pc.green("→")} ${pc.cyan(".claude/")} ${pc.dim("+")} ${pc.cyan(".agents/")}    Agent config directories`,
      "",
    ].join("\n"),
  );

  let description: string;
  let language: string | undefined;
  let framework: string | undefined;
  let isTypeScript = detected.isTypeScript;

  if (opts.yes) {
    description = `A new software project called ${name}, scaffolded with sts-ai.`;
    language = isTypeScript ? "TypeScript" : undefined;
  } else {
    const answer = await p.group(
      {
        description: () =>
          p.text({
            message: "Describe your project in 1–3 sentences:",
            placeholder: "e.g. A Next.js app for tracking climbing sessions with a Postgres backend.",
            validate: (v) =>
              v.trim().length < 10 ? "Please give a bit more detail." : undefined,
          }),
        language: () =>
          p.text({
            message: "Primary language? (optional)",
            placeholder: isTypeScript ? "TypeScript" : "Python, Go, Rust, ...",
          }),
        framework: () =>
          p.text({
            message: "Framework? (optional)",
            placeholder: "Next.js, FastAPI, ...",
          }),
        isTypeScript: () =>
          p.confirm({
            message: "Scaffold a TypeScript project structure?",
            initialValue: isTypeScript,
          }),
      },
      {
        onCancel: () => {
          p.cancel("Cancelled.");
          process.exit(0);
        },
      },
    );

    description = String(answer.description);
    language = answer.language ? String(answer.language) : undefined;
    framework = answer.framework ? String(answer.framework) : undefined;
    isTypeScript = Boolean(answer.isTypeScript);
  }

  const spinner = p.spinner();
  spinner.start("Generating agentic files with Claude…");

  let generated: Awaited<ReturnType<typeof generateAgenticFiles>>;
  try {
    if (opts.dryRun) {
      generated = placeholderFiles(description);
    } else {
      generated = await generateAgenticFiles({
        prompt: buildMetaPrompt({ description, language, framework, isTypeScript, useAgents: true }),
        model: config.model,
        verbose: opts.verbose,
        stream: !opts.verbose,
      });
    }
    spinner.stop("Done generating.");
  } catch (err) {
    spinner.stop("Generation failed.");
    throw err;
  }

  const entries: WritePlanEntry[] = [
    { kind: "file", targetPath: "CLAUDE.md", contents: trailingNewline(generated.claudeMd) },
    { kind: "file", targetPath: "AGENTS.md", contents: trailingNewline(generated.agentsMd) },
    { kind: "file", targetPath: "CHANGELOG.md", contents: trailingNewline(generated.changelogMd) },
    {
      kind: "file",
      targetPath: ".claude/settings.json",
      contents: prettyJson(generated.claudeSettingsJson),
    },
    {
      kind: "file",
      targetPath: ".agents/config.json",
      contents: prettyJson(generated.agentsConfigJson),
    },
  ];

  if (isTypeScript) {
    const pkgName = name.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    entries.push(...buildTypeScaffold({ name: pkgName, description }));
  }

  await ensureDir(root);
  console.log();
  if (opts.dryRun) console.log(pc.yellow("Dry run — no files will be written.\n"));
  const written = await applyPlan({ root, entries } satisfies WritePlan, { dryRun: opts.dryRun });

  console.log();
  p.outro(
    opts.dryRun
      ? pc.yellow("Dry run complete.")
      : pc.green(
          `Created ${pc.bold(name)} — ${written.length} file(s) written.\n\n  ${pc.dim(`cd ${name}`)}`,
        ),
  );
}

function trailingNewline(s: string): string {
  return s.endsWith("\n") ? s : `${s}\n`;
}

function prettyJson(s: string): string {
  try {
    return `${JSON.stringify(JSON.parse(s), null, 2)}\n`;
  } catch {
    return trailingNewline(s);
  }
}

function placeholderFiles(description: string): Awaited<ReturnType<typeof generateAgenticFiles>> {
  return {
    claudeMd: `# CLAUDE.md\n\n${description}\n`,
    agentsMd: `# AGENTS.md\n\n${description}\n`,
    changelogMd: "# Changelog\n\n## [Unreleased]\n\n## [0.1.0]\n- Initial scaffolding.\n",
    claudeSettingsJson: JSON.stringify({ permissions: {} }, null, 2),
    agentsConfigJson: JSON.stringify({ project: { description } }, null, 2),
  };
}

async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}
