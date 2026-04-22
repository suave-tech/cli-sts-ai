import { Command } from "commander";
import pc from "picocolors";
import { runAudit } from "./commands/audit.js";
import { runCreate } from "./commands/create.js";
import { runSetup } from "./commands/setup.js";
import { printBanner } from "./lib/banner.js";

const VERSION = "0.1.0";

const program = new Command();

program
  .name("sts-ai")
  .description("AI-powered agentic setup CLI")
  .version(VERSION, "-v, --version")
  .option("--verbose", "show verbose output including LLM prompts/responses")
  .option("-y, --yes", "skip confirmation prompts")
  .option("--dry-run", "show what would be created without writing anything")
  .hook("preAction", () => {
    printBanner();
  });

program
  .command("setup", { isDefault: true })
  .description("One-time tool setup — save your API key and see available commands")
  .action(async (_opts, cmd) => {
    try {
      await runSetup();
    } catch (err) {
      handleError(err, cmd.optsWithGlobals().verbose);
    }
  });

program
  .command("create")
  .description("Scaffold a new AI-ready project in a new directory")
  .argument("[name]", "project directory name")
  .action(async (name: string | undefined, _opts, cmd) => {
    const g = cmd.optsWithGlobals();
    try {
      await runCreate({
        name,
        verbose: Boolean(g.verbose),
        yes: Boolean(g.yes),
        dryRun: Boolean(g.dryRun),
      });
    } catch (err) {
      handleError(err, g.verbose);
    }
  });

program
  .command("audit")
  .description("Audit a directory for agentic files")
  .argument("[path]", "directory to audit", ".")
  .action(async (path: string, _opts, cmd) => {
    try {
      await runAudit({ targetDir: path });
    } catch (err) {
      handleError(err, cmd.optsWithGlobals().verbose);
    }
  });

function handleError(err: unknown, verbose?: boolean): never {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`\n${pc.red("✖")} ${pc.bold("Error:")} ${message}`);
  if (verbose && err instanceof Error && err.stack) {
    console.error(pc.dim(err.stack));
  }
  process.exit(1);
}

program.parseAsync(process.argv).catch((err) => handleError(err));
