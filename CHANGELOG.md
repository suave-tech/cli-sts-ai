# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] — 2026-04-21

### Added

- Initial release of the `sts-ai` CLI.
- `sts-ai setup` command: interactive flow that generates `CLAUDE.md`, `AGENTS.md`,
  `CHANGELOG.md`, `.claude/settings.json`, and `.agents/config.json` via the Anthropic API.
- `sts-ai audit [path]` command: reports presence of agentic files with a health score.
- `sts-ai init [name]` command: creates a new directory and runs the setup flow inside it.
- TypeScript project scaffolding when the target project is TypeScript (`package.json`,
  `tsconfig.json`, `biome.json`, `lefthook.yml`, `tsup.config.ts`, `src/index.ts`, `.gitignore`).
- `--dry-run`, `--yes`, and `--verbose` flags.
- `.sts-ai/config.json` override support for audit list and model.
