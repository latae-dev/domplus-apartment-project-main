import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const directory = resolve(process.env.BACKUP_DIR ?? "storage/backups");
mkdirSync(directory, { recursive: true });
const timestamp = new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-");
const output = resolve(directory, `dormplus-${timestamp}.dump`);
const result = spawnSync(
  "pg_dump",
  ["--format=custom", "--no-owner", "--no-privileges", `--file=${output}`, databaseUrl],
  { stdio: "inherit", shell: process.platform === "win32" },
);
if (result.status !== 0) {
  throw new Error(`pg_dump failed with exit code ${result.status ?? "unknown"}`);
}
console.log(`Backup created: ${output}`);
