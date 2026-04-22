export interface MetaPromptInput {
  description: string;
  language?: string;
  framework?: string;
  useAgents?: boolean;
  isTypeScript?: boolean;
}

export function buildMetaPrompt(input: MetaPromptInput): string {
  const { description, language, framework, useAgents, isTypeScript } = input;

  return `You are an expert at creating high-quality project instruction files for AI coding agents.

The user has described their project as follows:
"""
${description}
"""

Additional context:
- Primary language: ${language ?? "unspecified"}
- Framework: ${framework ?? "unspecified"}
- Uses AI agents: ${useAgents ? "yes" : "unspecified"}
- TypeScript: ${isTypeScript ? "yes" : "no"}

Generate the following files. Respond ONLY with a single JSON object and no surrounding prose or
markdown code fences. The JSON object must match this shape exactly:

{
  "claudeMd": "<full contents of CLAUDE.md>",
  "agentsMd": "<full contents of AGENTS.md>",
  "changelogMd": "<full contents of CHANGELOG.md>",
  "claudeSettingsJson": "<full JSON string contents of .claude/settings.json>",
  "agentsConfigJson": "<full JSON string contents of .agents/config.json>"
}

Guidelines for each file:

1. CLAUDE.md — a focused, high-signal system prompt for Claude. Include:
   - Project overview (1 paragraph)
   - Tech stack & conventions
   - Key directories and their purpose (if inferable)
   - Coding standards and constraints
   - How to run, test, build
   - What NOT to do (common pitfalls)
   Keep it under ~250 lines. Use markdown headings.

2. AGENTS.md — a provider-agnostic version of the same. Slightly more general.
   Should be useful to Cursor, Codex, Aider, and other agents. Under ~200 lines.

3. CHANGELOG.md — Keep-a-Changelog format, with an "Unreleased" section and an initial
   "0.1.0" entry dated today noting "Initial project scaffolding."

4. claudeSettingsJson — a valid JSON string for .claude/settings.json. Include sensible
   permission presets (e.g. allow Read/Edit/Glob/Grep; prompt for destructive Bash).

5. agentsConfigJson — a valid JSON string for .agents/config.json describing the project
   for generic agent tooling.

Make all content specific to the described project. Do not include placeholder text like
"<your project here>"; use the description to make concrete choices.`;
}
