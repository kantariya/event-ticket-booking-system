import { execSync } from "node:child_process";
import { assertTestDatabase, loadTestEnv } from "./helpers/db.js";

export function setup(): void {
  loadTestEnv();
  assertTestDatabase();

  execSync("npx prisma migrate deploy", {
    cwd: process.cwd(),
    stdio: "inherit",
    env: { ...process.env },
  });
}
