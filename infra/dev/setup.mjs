import { constants } from "node:fs";
import { copyFile } from "node:fs/promises";
import { $ } from "zx";
import { fileURLToPath } from "node:url";

const ROOT = new URL("../../", import.meta.url);
$.cwd = fileURLToPath(ROOT);
$.stdio = "inherit";

const PREFIX = "[infra/dev/setup]";

function log(message, type = "info") {
  const output = `${PREFIX} [${type.toUpperCase()}] ${message}`;

  if (type === "error") {
    console.error(output);
    return;
  }

  console.log(output);
}

async function setupEnvFiles() {
  log("Preparing environment files...");

  const files = [
    ["apps/api/.env.example", "apps/api/.env"],
    ["apps/web/.env.example", "apps/web/.env.local"],
  ];

  for (const [source, target] of files) {
    try {
      await copyFile(
        new URL(source, ROOT),
        new URL(target, ROOT),
        constants.COPYFILE_EXCL,
      );

      log(`Created ${target}.`, "success");
    } catch (error) {
      if (error.code === "EEXIST") {
        log(`${target} already exists. Skipping.`);
        continue;
      }

      throw new Error(`Failed to configure ${target}: ${error.message}`);
    }
  }
}

async function upCompose() {
  log("Starting development infrastructure...");

  await $`docker compose -f infra/dev/compose.yaml up -d --wait --wait-timeout 120`;

  log("Development infrastructure is healthy.", "success");
}

async function downCompose() {
  log("Stopping development infrastructure...");
  await $`docker compose -f infra/dev/compose.yaml down`;
  log("Development infrastructure stopped.", "success");
}

async function prepareDatabase() {
  log("Generating Prisma client...");
  await $`pnpm --filter @mockment/api exec prisma generate`;

  log("Prisma client generated successfully.", "success");
  log("Applying database migrations...");

  await $`pnpm --filter @mockment/api exec prisma migrate dev`;
  log("Database migrations applied successfully.", "success");
}

async function checkVirtualClock() {
  log("Checking virtual clock...");
  await $`pnpm --filter @mockment/api exec tsx scripts/check-virtual-clock.ts`;
  log("Virtual clock checked successfully.", "success");
}

async function main() {
  log("Starting development environment setup...");

  try {
    await setupEnvFiles();
    await upCompose();
    await prepareDatabase();
    await checkVirtualClock();

    log("Development environment is ready.", "success");
  } catch (error) {
    log(`Development setup failed: ${error.message}`, "error");

    process.exitCode = 1;
  }
}

await main();
