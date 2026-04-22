import pc from "picocolors";

const BANNER = `
   ███████╗████████╗███████╗      █████╗ ██╗
   ██╔════╝╚══██╔══╝██╔════╝     ██╔══██╗██║
   ███████╗   ██║   ███████╗     ███████║██║
   ╚════██║   ██║   ╚════██║     ██╔══██║██║
   ███████║   ██║   ███████║     ██║  ██║██║
   ╚══════╝   ╚═╝   ╚══════╝     ╚═╝  ╚═╝╚═╝
`;

export function printBanner(): void {
  const lines = BANNER.split("\n");
  for (const line of lines) {
    console.log(pc.magenta(line));
  }
  console.log(
    `   ${pc.dim("AI-powered agentic setup —")} ${pc.bold(pc.cyan("make vibe coding easy"))}\n`,
  );
}
