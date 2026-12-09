import { constants } from "node:fs";
import { copyFile } from "node:fs/promises";

const root = new URL("../../", import.meta.url);

// Create .env files from examples if they don't exist
for (const [example, target] of [
  ["apps/api/.env.example", "apps/api/.env"],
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
    if (error.code !== "EEXIST") throw error;
  }
}
