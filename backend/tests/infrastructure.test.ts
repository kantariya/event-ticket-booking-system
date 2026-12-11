import { describe, expect, it } from "vitest";
import { getPrismaClient } from "./helpers/db.js";

describe("backend testing infrastructure", () => {
  it("uses isolated persistent test SQLite database", async () => {
    expect(process.env.NODE_ENV).toBe("test");
    expect(process.env.DATABASE_URL).toContain("test.db");
    expect(process.env.DATABASE_URL).not.toContain("dev.db");

    const prisma = getPrismaClient();
    const userCount = await prisma.user.count();
    expect(userCount).toBe(0);
  });
});
