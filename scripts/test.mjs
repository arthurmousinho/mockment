import { run } from "./run.mjs";
import { env } from "../infra/test/setup.mjs";
import { constants } from "node:fs";
import { copyFile } from "node:fs/promises";

try {
  await copyFile(
    new URL("../apps/web/.env.example", import.meta.url),
    new URL("../apps/web/.env.local", import.meta.url),
    constants.COPYFILE_EXCL,
  );
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}

// Start the API using its existing test script.
process.exitCode = await run(
  "pnpm",
  ["--filter", "@mockment/api", "test"],
  env,
);
