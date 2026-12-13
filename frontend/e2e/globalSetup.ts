import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export default function globalSetup() {
  const backendDir = path.resolve(process.cwd(), "../backend");
  const testDbPath = path.join(backendDir, "prisma", "test.db");

  for (const suffix of ["", "-journal", "-wal", "-shm"]) {
    fs.rmSync(`${testDbPath}${suffix}`, { force: true });
  }

  const e2eEnv = {
    ...process.env,
    NODE_ENV: "test",
    DATABASE_URL: "file:./test.db",
    JWT_SECRET: "e2e-test-jwt-secret-key-2026",
    JWT_EXPIRES_IN: "1h",
  };

  execSync("npx prisma migrate deploy", {
    cwd: backendDir,
    env: e2eEnv,
    stdio: "inherit",
  });

  execSync("npx tsx prisma/seed.ts", {
    cwd: backendDir,
    env: e2eEnv,
    stdio: "inherit",
  });
}
