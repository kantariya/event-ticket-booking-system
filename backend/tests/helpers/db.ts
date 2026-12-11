import dotenv from "dotenv";
import path from "node:path";
import { disconnectPrisma, getPrismaClient } from "../../src/config/prisma.js";

export function loadTestEnv(): void {
  dotenv.config({
    path: path.resolve(process.cwd(), ".env.test"),
    override: true,
  });
  process.env.NODE_ENV = "test";
}

export function assertTestDatabase(): void {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || !databaseUrl.includes("test.db") || databaseUrl.includes("dev.db")) {
    throw new Error(
      `Refusing to run test database operations against non-test DATABASE_URL: "${databaseUrl ?? ""}"`
    );
  }
}

export async function resetDatabase(): Promise<void> {
  assertTestDatabase();
  const prisma = getPrismaClient();
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export { disconnectPrisma, getPrismaClient };
