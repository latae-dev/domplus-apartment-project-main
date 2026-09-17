import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const databaseUrl = process.env.DATABASE_URL;
const backupFile = process.env.BACKUP_FILE;
if (!databaseUrl || !backupFile) {
  throw new Error("DATABASE_URL and BACKUP_FILE are required");
}
if (process.env.CONFIRM_DB_RESTORE !== "YES") {
  throw new Error("Set CONFIRM_DB_RESTORE=YES to confirm destructive restore");
}
const file = resolve(backupFile);
if (!existsSync(file)) {
  throw new Error(`Backup file not found: ${file}`);
}

const result = spawnSync(
  "pg_restore",
  [
    "--clean",
    "--if-exists",
    "--no-owner",
    "--no-privileges",
    `--dbname=${databaseUrl}`,
    file,
  ],
  { stdio: "inherit", shell: process.platform === "win32" },
);
if (result.status !== 0) {
  throw new Error(`pg_restore failed with exit code ${result.status ?? "unknown"}`);
}
console.log(`Restore completed from: ${file}`);
