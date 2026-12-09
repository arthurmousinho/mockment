import { constants } from "node:fs";
import { copyFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { $ } from "zx";

const ROOT = new URL("../../", import.meta.url);
const PREFIX = "[infra/test/setup]";
$.cwd = fileURLToPath(ROOT);
$.stdio = "inherit";

function log(message, type = "info") {
  const output = `${PREFIX} [${type.toUpperCase()}] ${message}`;
  if (type === "error") {
    console.error(output);
    return;
  }
  console.log(output);
}

async function setupEnvFile() {
  log("Preparing test environment file...");
  const example = "apps/api/.env.test.example";
  const target = "apps/api/.env.test";
  try {
    await copyFile(
      new URL(example, ROOT),
      new URL(target, ROOT),
      constants.COPYFILE_EXCL,
    );
    log(`Created ${target}.`, "success");
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    log(`${target} already exists. Skipping.`);
  }
  return parseEnv(await readFile(new URL(target, ROOT), "utf8"));
}

function validateTestEnv(testEnv) {
  const required = [
    "NODE_ENV",
    "HOST",
    "PORT",
    "API_VERSION",
    "WEB_URL",
    "DATABASE_URL",
    "DATABASE_USER",
    "DATABASE_PASSWORD",
    "DATABASE_NAME",
    "DATABASE_HOST",
    "DATABASE_PORT",
  ];

  if (required.some((key) => !testEnv[key])) {
    throw new Error("Missing required test environment variables");
  }

  const databaseUrl = new URL(testEnv.DATABASE_URL);
  const localHosts = ["localhost", "127.0.0.1"];
  if (
    testEnv.NODE_ENV !== "test" ||
    databaseUrl.protocol !== "mysql:" ||
    !localHosts.includes(databaseUrl.hostname) ||
    databaseUrl.port !== "3307" ||
    databaseUrl.pathname !== "/mockment_test" ||
    databaseUrl.search ||
    databaseUrl.hash ||
    !localHosts.includes(testEnv.DATABASE_HOST) ||
    testEnv.DATABASE_PORT !== "3307" ||
    testEnv.DATABASE_NAME !== "mockment_test" ||
    decodeURIComponent(databaseUrl.username) !== testEnv.DATABASE_USER ||
    decodeURIComponent(databaseUrl.password) !== testEnv.DATABASE_PASSWORD
  ) {
    throw new Error(
      "Refusing to use a database other than local mockment_test on port 3307",
    );
  }
}

async function prepareEnv() {
  const testEnv = await setupEnvFile();
  validateTestEnv(testEnv);
  const env = { ...process.env, ...testEnv };
  log("Validating API environment...");
  await $({
    env,
  })`pnpm --filter @mockment/api exec tsx -e ${'import "./src/config/env.ts"'}`;
  return env;
}

async function upCompose() {
  log("Starting test infrastructure...");
  await $`docker compose --project-name mockment-test -f infra/test/compose.yaml up -d --wait --wait-timeout 120 --force-recreate mysql-test`;
}

async function prepareDatabase(env) {
  log("Generating Prisma client and applying migrations...");
  await $({ env })`pnpm --filter @mockment/api exec prisma generate`;
  await $({ env })`pnpm --filter @mockment/api exec prisma migrate deploy`;
}

async function main() {
  log("Starting test environment setup...");

  try {
    const env = await prepareEnv();
    await upCompose();
    await prepareDatabase(env);

    log("Test environment is ready.", "success");
    return env;
  } catch (error) {
    log(`Test setup failed: ${error.message}`, "error");
    throw error;
  }
}

export const env = await main();
