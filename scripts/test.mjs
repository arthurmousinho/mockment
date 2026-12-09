import { run } from "./run.mjs";
import { constants } from "node:fs";
import { copyFile, readFile } from "node:fs/promises";
import { parseEnv } from "node:util";

// Resolve paths from this script so startup also works outside the repo root.
const root = new URL("../", import.meta.url);

// Bootstrap local environment files without overwriting existing configuration.
for (const [example, target] of [
  ["apps/api/.env.test.example", "apps/api/.env.test"],
  ["apps/web/.env.example", "apps/web/.env.local"],
]) {
  try {
    await copyFile(
      new URL(example, root),
      new URL(target, root),
      constants.COPYFILE_EXCL,
    );
    console.log(`Created ${target} from ${example}`);
  } catch (error) {
    // Existing files are expected; surface other failures, such as permissions.
    if (error.code !== "EEXIST") throw error;
  }
}

// Use the test environment for Prisma commands as well as the API.
const testEnv = parseEnv(
  await readFile(new URL("apps/api/.env.test", root), "utf8"),
);
const databaseUrl = new URL(testEnv.DATABASE_URL);
if (
  testEnv.NODE_ENV !== "test" ||
  databaseUrl.protocol !== "mysql:" ||
  !["localhost", "127.0.0.1"].includes(databaseUrl.hostname) ||
  databaseUrl.port !== "3307" ||
  databaseUrl.pathname !== "/mockment_test"
) {
  throw new Error(
    "Refusing to reset a database other than local mockment_test on port 3307",
  );
}
const env = { ...process.env, ...testEnv };

// Start the isolated test database and wait until it is healthy.
const code = await run("docker", [
  "compose",
  "-f",
  "infra/test/compose.yaml",
  "up",
  "-d",
  "--wait",
  "mysql-test",
]);
// Stop immediately if the database fails to start.
if (code !== 0) process.exit(code);

// Reset and migrate the test database, then generate the Prisma client.
for (const args of [
  ["exec", "prisma", "migrate", "reset"],
  ["exec", "prisma", "migrate", "deploy"],
]) {
  const result = await run("pnpm", ["--filter", "@mockment/api", ...args], env);
  if (result !== 0) process.exit(result);
}

// Start the API using its existing test script.
process.exitCode = await run(
  "pnpm",
  ["--filter", "@mockment/api", "test"],
  env,
);
