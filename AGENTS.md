# AGENTS.md — @suavetech/cli

Provider-agnostic guidance for AI coding agents working in this repository
(Claude, Cursor, Codex, Aider, Windsurf, etc.).

## What this project is

A Node.js + TypeScript CLI (`suave`) that scaffolds agentic files and optional TypeScript
project structure by calling an LLM. Installed as a `bin` entry pointing at a single bundled
ESM file in `dist/`.

## Commands

| Task          | Command                |
| ------------- | ---------------------- |
| Install       | `pnpm install`         |
| Build         | `pnpm build`           |
| Dev (watch)   | `pnpm dev`             |
| Lint / format | `pnpm lint` / `pnpm format` |
| Typecheck     | `pnpm typecheck`       |
| Run CLI       | `pnpm start <command>` |

## Editing guidance

- Stick to the existing module boundary: commands orchestrate, `lib/` has the logic,
  `templates/` is static scaffolding. Don't blur these.
- When adding a new command, register it in `src/index.ts` and put the handler in
  `src/commands/<name>.ts`.
- When adding a new agentic file to the audit list, edit `DEFAULT_AGENTIC_FILES` in
  `src/lib/config.ts`.
- The LLM contract (JSON fields returned from the meta-prompt) is defined in
  `src/lib/llm.ts` (`GeneratedAgenticFiles`) and produced by `src/lib/prompts.ts`. If you
  change one, change the other.
- Keep the CLI usable offline for `--dry-run` and `audit` — they must not require an API key.

## Conventions

- ESM only. Internal imports end in `.js`.
- `pnpm`, `biome`, `lefthook`. Do not introduce alternatives.
- `noUncheckedIndexedAccess` is on — handle `undefined` from array indexing.

## Don't

- Don't commit generated output from running the CLI against this repo unless intended.
- Don't log secrets or the raw API key.
- Don't break the shebang in the built output.
