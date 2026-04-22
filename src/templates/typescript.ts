import type { WritePlanEntry } from "../lib/scaffold.js";

export interface TsScaffoldInput {
  name: string;
  description: string;
}

export function buildTypeScaffold(input: TsScaffoldInput): WritePlanEntry[] {
  const { name, description } = input;

  const packageJson = {
    name,
    version: "0.1.0",
    description,
    type: "module",
    main: "./dist/index.js",
    scripts: {
      dev: "tsup --watch",
      build: "tsup",
      start: "node dist/index.js",
      lint: "biome check .",
      format: "biome format --write .",
      typecheck: "tsc --noEmit",
    },
    devDependencies: {
      "@biomejs/biome": "latest",
      "@types/node": "latest",
      lefthook: "latest",
      tsup: "latest",
      typescript: "latest",
    },
    packageManager: "pnpm@9.0.0",
  };

  const tsconfig = {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "Bundler",
      lib: ["ES2022"],
      outDir: "./dist",
      rootDir: "./src",
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      resolveJsonModule: true,
      sourceMap: true,
      isolatedModules: true,
      noUncheckedIndexedAccess: true,
    },
    include: ["src/**/*"],
    exclude: ["node_modules", "dist"],
  };

  const biome = {
    $schema: "https://biomejs.dev/schemas/1.9.0/schema.json",
    vcs: { enabled: true, clientKind: "git", useIgnoreFile: true },
    files: { ignore: ["dist", "node_modules"] },
    formatter: { enabled: true, indentStyle: "space", indentWidth: 2, lineWidth: 100 },
    organizeImports: { enabled: true },
    linter: { enabled: true, rules: { recommended: true } },
    javascript: {
      formatter: { quoteStyle: "double", semicolons: "always", trailingCommas: "all" },
    },
  };

  const tsupConfig = `import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node18",
  platform: "node",
  outDir: "dist",
  clean: true,
  sourcemap: true,
});
`;

  const lefthook = `pre-commit:
  parallel: true
  commands:
    biome-check:
      glob: "*.{js,ts,jsx,tsx,json}"
      run: pnpm biome check --write --no-errors-on-unmatched {staged_files}
      stage_fixed: true
    typecheck:
      glob: "*.{ts,tsx}"
      run: pnpm typecheck
`;

  const gitignore = `node_modules/
dist/
.env
.env.local
.DS_Store
*.log
.turbo/
.cache/
coverage/
*.tsbuildinfo
.idea/
.vscode/
`;

  const indexTs = `export function main(): void {
  console.log("Hello from ${name}");
}

main();
`;

  return [
    {
      kind: "file",
      targetPath: "package.json",
      contents: `${JSON.stringify(packageJson, null, 2)}\n`,
    },
    {
      kind: "file",
      targetPath: "tsconfig.json",
      contents: `${JSON.stringify(tsconfig, null, 2)}\n`,
    },
    { kind: "file", targetPath: "biome.json", contents: `${JSON.stringify(biome, null, 2)}\n` },
    { kind: "file", targetPath: "tsup.config.ts", contents: tsupConfig },
    { kind: "file", targetPath: "lefthook.yml", contents: lefthook },
    { kind: "file", targetPath: ".gitignore", contents: gitignore },
    { kind: "file", targetPath: "src/index.ts", contents: indexTs },
  ];
}
