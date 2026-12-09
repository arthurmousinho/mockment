import { constants } from "node:fs";
import { copyFile, readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import { run } from "../../scripts/run.mjs";

const root = new URL("../../", import.meta.url);

// Create env file from example if they don't exist
const example = "apps/api/.env.test.example";
const target = "apps/api/.env.test";
try {
  await copyFile(
    new URL(example, root),
    new URL(target, root),
    constants.COPYFILE_EXCL,
  );
  console.log(`Created ${target} from ${example}`);
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}

const testEnv = parseEnv(await readFile(new URL(target, root), "utf8"));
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

export const env = { ...process.env, ...testEnv };

// Validate the remaining API environment settings before provisioning anything.
let code = await run(
  "pnpm",
  [
    "--filter",
    "@mockment/api",
    "exec",
    "tsx",
    "-e",
    'import "./src/config/env.ts"',
  ],
  env,
);
if (code !== 0) process.exit(code);

// Recreate the container so its tmpfs database is empty for every run.
code = await run("docker", [
  "compose",
  "--project-name",
  "mockment-test",
  "-f",
  "infra/test/compose.yaml",
  "up",
  "-d",
  "--wait",
  "--wait-timeout",
  "120",
  "--force-recreate",
  "mysql-test",
]);
if (code !== 0) process.exit(code);

for (const args of [["generate"], ["migrate", "deploy"]]) {
  code = await run(
    "pnpm",
    ["--filter", "@mockment/api", "exec", "prisma", ...args],
    env,
  );
  if (code !== 0) process.exit(code);
}
