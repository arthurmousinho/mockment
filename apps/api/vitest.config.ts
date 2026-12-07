import { defineConfig } from "vitest/config";
import { config } from "dotenv";
import { fileURLToPath } from "node:url";

const testEnv = config({
  path: fileURLToPath(new URL(".env.test", import.meta.url)),
  override: true,
  quiet: true,
});

if (testEnv.error) {
  throw testEnv.error;
}

const { envSchema } = await import("./src/config/env.ts");
const parsed = envSchema.parse(testEnv.parsed ?? {});

if (parsed.NODE_ENV !== "test") {
  throw new Error("NODE_ENV must be test in .env.test");
}

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/integration/**/*.test.ts"],
    fileParallelism: false,
  },
});
