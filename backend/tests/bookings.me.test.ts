import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createTestUser, futureDateIso } from "./helpers/auth.js";
import { getPrismaClient } from "./helpers/db.js";

describe("GET /api/bookings/me", () => {
  const app = createApp();

  it("requires authentication", async () => {
    const response = await request(app).get("/api/bookings/me");
    expect(response.status).toBe(401);
  });

  it("returns an empty array when the user has no bookings", async () => {
    const { token } = await createTestUser({ role: "USER" });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("returns only the authenticated user's confirmed and cancelled bookings newest first with event details and historical prices", async () => {
    const { user: alice, token: aliceToken } = await createTestUser({
      email: "alice@example.com",
    });
    const { user: bob } = await createTestUser({
      email: "bob@example.com",
    });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "ME-01",
        name: "Jazz Night",
        venue: "Blue Note",
        category: "concert",
        dateTime: new Date(futureDateIso(48)),
        ticketPrice: 6000, // updated price 60.00 (different from historical booking price)
        seatsAvailable: 50,
      },
    });

    const olderTime = new Date(Date.now() - 60_000);
    const newerTime = new Date(Date.now() - 10_000);

    await prisma.booking.create({
      data: {
        userId: alice.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: 8000, // historical 40.00 * 2
        status: "CANCELLED",
        bookedAt: olderTime,
      },
    });

    await prisma.booking.create({
      data: {
        userId: alice.id,
        eventId: event.id,
        tickets: 1,
        totalPrice: 6000,
        status: "CONFIRMED",
        bookedAt: newerTime,
      },
    });

    // Bob's booking must never be returned to Alice
    await prisma.booking.create({
      data: {
        userId: bob.id,
        eventId: event.id,
        tickets: 3,
        totalPrice: 18000,
        status: "CONFIRMED",
        bookedAt: new Date(),
      },
    });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${aliceToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0]).toMatchObject({
      userId: alice.id,
      eventId: event.id,
      tickets: 1,
      totalPrice: 60,
      status: "CONFIRMED",
      event: {
        id: event.id,
        eventCode: "ME-01",
        name: "Jazz Night",
        venue: "Blue Note",
        category: "concert",
        ticketPrice: 60,
      },
    });
    expect(response.body[1]).toMatchObject({
      userId: alice.id,
      eventId: event.id,
      tickets: 2,
      totalPrice: 80,
      status: "CANCELLED",
    });
  });
});
