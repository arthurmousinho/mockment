import { run } from "./run.mjs";
import "../infra/dev/setup.mjs";

// Generate the client, apply migrations, and check the clock before starting apps.
for (const args of [
  ["--filter", "@mockment/api", "exec", "prisma", "generate"],
  ["--filter", "@mockment/api", "exec", "prisma", "migrate", "dev"],
  [
    "--filter",
    "@mockment/api",
    "exec",
    "tsx",
    "scripts/check-virtual-clock.ts",
  ],
  ["-r", "--parallel", "dev"],
]) {
  const code = await run("pnpm", args);
  // Stop immediately if a prerequisite fails.
  if (code !== 0) process.exit(code);
}
