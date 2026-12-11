import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { pathToFileURL } from "node:url";

const BCRYPT_SALT_ROUNDS = 10;

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export async function seedDatabase(prisma: PrismaClient): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed demo credentials in production");
  }

  const adminPasswordHash = await bcrypt.hash("Admin@123", BCRYPT_SALT_ROUNDS);
  const userPasswordHash = await bcrypt.hash("User@123", BCRYPT_SALT_ROUNDS);

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@example.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      name: "Demo User",
      email: "user@example.com",
      passwordHash: userPasswordHash,
      role: "USER",
    },
  });

  const sampleEvents = [
    {
      eventCode: "EVT-CONCERT-01",
      name: "Symphony Under the Stars",
      venue: "Grand Amphitheatre",
      category: "concert",
      dateTime: daysFromNow(7),
      ticketPrice: 4999, // 49.99
      seatsAvailable: 120,
    },
    {
      eventCode: "EVT-CONF-01",
      name: "Full-Stack Architecture Summit",
      venue: "Metro Convention Center",
      category: "conference",
      dateTime: daysFromNow(14),
      ticketPrice: 12500, // 125.00
      seatsAvailable: 250,
    },
    {
      eventCode: "EVT-SPORT-01",
      name: "Championship Finals Night",
      venue: "National Arena",
      category: "sports",
      dateTime: daysFromNow(21),
      ticketPrice: 7500, // 75.00
      seatsAvailable: 500,
    },
    {
      eventCode: "EVT-THEATRE-01",
      name: "The Glass Stage Revival",
      venue: "Royal Playhouse",
      category: "theatre",
      dateTime: daysFromNow(30),
      ticketPrice: 6000, // 60.00
      seatsAvailable: 80,
    },
  ];

  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }
}

const isDirectExecution =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  await import("dotenv/config");
  const prisma = new PrismaClient();
  try {
    await seedDatabase(prisma);
    console.log("Database seeded successfully.");
  } finally {
    await prisma.$disconnect();
  }
}
