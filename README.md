# sts-ai

AI-powered agentic setup CLI. Scaffolds `CLAUDE.md`, `AGENTS.md`, and related files for
AI-assisted coding workflows — so agents like Claude, Cursor, and Codex have what they need
from day one.

## Install

```bash
pnpm add -g sts-ai
# or
npx sts-ai setup
```

## Quickstart

```bash
export ANTHROPIC_API_KEY=sk-ant-...

sts-ai setup              # scaffold agentic files in the current directory
sts-ai audit              # check which agentic files exist
sts-ai init my-project    # new directory + full setup
```

## Commands

| Command                | Description                                              |
| ---------------------- | -------------------------------------------------------- |
| `sts-ai setup [path]`  | Interactive flow. Asks about your project, calls an LLM, |
|                        | writes `CLAUDE.md`, `AGENTS.md`, `CHANGELOG.md`,         |
|                        | `.claude/settings.json`, `.agents/config.json`.          |
| `sts-ai audit [path]`  | Reports which agentic files exist. Exits non-zero if a   |
|                        | required file is missing.                                |
| `sts-ai init [name]`   | Creates a new empty directory and runs `setup` inside.   |

### Flags

- `--dry-run` — show what would be written without writing.
- `--yes`, `-y` — skip confirmation prompts.
- `--verbose` — print the meta-prompt and streamed LLM response.

## Configuration

Create `.sts-ai/config.json` in your project to override the audit list or model:

```json
{
  "model": "claude-sonnet-4-6",
  "agenticFiles": [
    { "type": "file", "path": "CLAUDE.md", "label": "Claude prompt", "required": true },
    { "type": "dir",  "path": ".cursor",   "label": "Cursor rules" }
  ]
}
```

## Environment

- `ANTHROPIC_API_KEY` — default provider key.
- `STS_AI_API_KEY` — overrides `ANTHROPIC_API_KEY` if set.

## Development

```bash
pnpm install
pnpm dev          # watch build
pnpm build        # emit dist/index.js
pnpm start setup  # run the built CLI
```

## License

MIT
