# CLAUDE.md — @suavetech/cli

## Project Overview

`@suavetech/cli` (`suave`) is an AI-powered CLI that scaffolds repositories for AI-assisted /
agentic coding workflows. It generates `CLAUDE.md`, `AGENTS.md`, and related agentic files by
sending a user's project description to an LLM (Anthropic Claude by default), then writing the
generated content to disk. It also scaffolds a full TypeScript project (`pnpm` + `biome` +
`lefthook` + `tsup`) when the target is a TypeScript project.

## Tech Stack

- **Runtime:** Node.js ≥ 18, ESM (`"type": "module"`)
- **Language:** TypeScript (strict)
- **Package manager:** `pnpm`
- **Build:** `tsup` → `dist/index.js` (single ESM bundle with shebang)
- **Lint/format:** `biome`
- **Git hooks:** `lefthook`
- **CLI framework:** `commander`
- **Prompts:** `@clack/prompts`
- **Colors:** `picocolors`
- **LLM SDK:** `@anthropic-ai/sdk`

## Directory Layout

```
src/
  index.ts           # commander entrypoint, wires up commands
  commands/
    setup.ts         # interactive + LLM-driven scaffolding
    audit.ts         # reports presence of agentic files
    init.ts          # creates a new dir + runs setup
  lib/
    banner.ts        # ANSI banner
    config.ts        # .suave/config.json loader + defaults
    detect.ts        # project-type detection (TS, pnpm/yarn, etc.)
    llm.ts           # Anthropic client + JSON response parsing
    prompts.ts       # meta-prompt template sent to the LLM
    scaffold.ts      # file writing, dry-run, overwrite logic
  templates/
    typescript.ts    # TS project scaffold (package.json, tsconfig, etc.)
```

## Conventions

- **Imports:** always use `.js` extensions for internal imports — required for ESM + tsup.
- **Style:** double quotes, semicolons, trailing commas. Run `pnpm format` to normalize.
- **Errors:** throw `Error` with human-readable messages; `index.ts` catches and pretty-prints.
- **User interaction:** prefer `@clack/prompts` — respect cancel (`p.isCancel`) and never hang.
- **File writes:** all writes go through `applyPlan` so `--dry-run` works uniformly.
- **Env vars:** read `SUAVE_API_KEY` first, then `ANTHROPIC_API_KEY`.
- **Defaults:** model defaults to `claude-sonnet-4-6`. Overridable via `.suave/config.json`.

## Running

```bash
pnpm install
pnpm build           # produces dist/index.js
pnpm start setup     # run the built CLI
pnpm dev             # watch mode (tsup --watch)
```

For local link testing:

```bash
pnpm build && pnpm link --global
suave audit
```

## What NOT To Do

- Don't introduce a new dependency for something the stdlib already covers (e.g. path, fs).
- Don't remove the tsup shebang banner — it's required for the `bin` entry to execute.
- Don't call the LLM without an API key check — fail fast with a friendly error.
- Don't silently overwrite user files. `applyPlan` skips existing files by default.
- Don't add ESLint/Prettier — Biome is the single source of formatting/linting truth.
- Don't write commentary-style comments; prefer self-documenting names.
