import bcrypt from "bcryptjs";
import { describe, expect, it } from "vitest";
import { seedDatabase } from "../prisma/seed.js";
import { getPrismaClient } from "./helpers/db.js";

describe("Database seed", () => {
  it("seeds admin, user, and at least three upcoming events with hashed passwords", async () => {
    const prisma = getPrismaClient();
    await seedDatabase(prisma);

    const admin = await prisma.user.findUnique({
      where: { email: "admin@example.com" },
    });
    const user = await prisma.user.findUnique({
      where: { email: "user@example.com" },
    });

    expect(admin).not.toBeNull();
    expect(admin!.role).toBe("ADMIN");
    expect(await bcrypt.compare("Admin@123", admin!.passwordHash)).toBe(true);

    expect(user).not.toBeNull();
    expect(user!.role).toBe("USER");
    expect(await bcrypt.compare("User@123", user!.passwordHash)).toBe(true);

    const events = await prisma.event.findMany();
    expect(events.length).toBeGreaterThanOrEqual(3);

    const now = Date.now();
    const categories = new Set(events.map((e) => e.category));
    const venues = new Set(events.map((e) => e.venue));
    expect(categories.size).toBeGreaterThanOrEqual(3);
    expect(venues.size).toBeGreaterThanOrEqual(3);
    for (const event of events) {
      expect(event.dateTime.getTime()).toBeGreaterThan(now);
      expect(event.seatsAvailable).toBeGreaterThan(0);
    }
  });

  it("is repeatable without creating duplicates or resetting existing seat inventory", async () => {
    const prisma = getPrismaClient();
    await seedDatabase(prisma);

    const eventsBefore = await prisma.event.findMany({ orderBy: { eventCode: "asc" } });
    const firstEvent = eventsBefore[0]!;
    const decrementedSeats = firstEvent.seatsAvailable - 5;

    await prisma.event.update({
      where: { id: firstEvent.id },
      data: { seatsAvailable: decrementedSeats },
    });

    await seedDatabase(prisma);

    const usersAfter = await prisma.user.findMany();
    const eventsAfter = await prisma.event.findMany({ orderBy: { eventCode: "asc" } });

    expect(usersAfter).toHaveLength(2);
    expect(eventsAfter).toHaveLength(eventsBefore.length);
    expect(eventsAfter[0]!.seatsAvailable).toBe(decrementedSeats);
  });

  it("refuses to seed demo credentials when NODE_ENV is production", async () => {
    const prisma = getPrismaClient();
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";

    try {
      await expect(seedDatabase(prisma)).rejects.toThrow(/production/i);
    } finally {
      process.env.NODE_ENV = originalEnv;
    }
  });
});
