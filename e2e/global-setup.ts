import { execSync } from "node:child_process";
import path from "node:path";

export default function globalSetup(): void {
  execSync("pnpm db:seed", {
    cwd: path.join(__dirname, ".."),
    stdio: "inherit",
    env: process.env,
  });
}
