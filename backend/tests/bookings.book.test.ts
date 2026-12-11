import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createTestUser, futureDateIso, pastDateIso } from "./helpers/auth.js";
import { getPrismaClient } from "./helpers/db.js";

describe("POST /api/events/:id/book", () => {
  const app = createApp();

  it("requires authentication", async () => {
    const response = await request(app)
      .post("/api/events/00000000-0000-4000-8000-000000000000/book")
      .send({ tickets: 1 });
    expect(response.status).toBe(401);
  });

  it("books tickets atomically, computes totalPrice accurately, and decrements seatsAvailable", async () => {
    const { user, token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "BOOK-01",
        name: "Indie Concert",
        venue: "Music Hall",
        category: "concert",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 4999, // 49.99
        seatsAvailable: 10,
      },
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      totalPrice: 149.97,
      status: "CONFIRMED",
    });
    expect(response.body.id).toBeTypeOf("string");
    expect(response.body.bookedAt).toBeTypeOf("string");

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent!.seatsAvailable).toBe(7);

    const savedBooking = await prisma.booking.findUnique({
      where: { id: response.body.id },
    });
    expect(savedBooking).not.toBeNull();
    expect(savedBooking!.totalPrice).toBe(14997);
    expect(savedBooking!.status).toBe("CONFIRMED");
  });

  it("rejects invalid ticket counts and does not modify seatsAvailable", async () => {
    const { token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "BOOK-VAL",
        name: "Validation Event",
        venue: "Hall",
        category: "conference",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 2000,
        seatsAvailable: 5,
      },
    });

    for (const badPayload of [{ tickets: 0 }, { tickets: -2 }, { tickets: 1.5 }, {}]) {
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set("Authorization", `Bearer ${token}`)
        .send(badPayload);
      expect(res.status).toBe(400);
    }

    const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchanged!.seatsAvailable).toBe(5);
  });

  it("rejects booking when requested tickets exceed seatsAvailable without altering inventory", async () => {
    const { token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "BOOK-FULL",
        name: "Almost Full",
        venue: "Small Room",
        category: "theatre",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 2500,
        seatsAvailable: 2,
      },
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(400);

    const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
    expect(unchanged!.seatsAvailable).toBe(2);
    expect(await prisma.booking.count({ where: { eventId: event.id } })).toBe(0);
  });

  it("rejects booking past or already started events and nonexistent events", async () => {
    const { token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const pastEvent = await prisma.event.create({
      data: {
        eventCode: "BOOK-PAST",
        name: "Past Event",
        venue: "Old Hall",
        category: "concert",
        dateTime: new Date(pastDateIso(2)),
        ticketPrice: 2000,
        seatsAvailable: 20,
      },
    });

    const pastRes = await request(app)
      .post(`/api/events/${pastEvent.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 1 });
    expect(pastRes.status).toBe(400);

    const notFoundRes = await request(app)
      .post("/api/events/00000000-0000-4000-8000-000000000000/book")
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 1 });
    expect(notFoundRes.status).toBe(404);
  });

  it("prevents overselling under concurrent booking requests", async () => {
    const users = await Promise.all([
      createTestUser({ email: "u1@example.com" }),
      createTestUser({ email: "u2@example.com" }),
      createTestUser({ email: "u3@example.com" }),
      createTestUser({ email: "u4@example.com" }),
    ]);

    const prisma = getPrismaClient();
    const event = await prisma.event.create({
      data: {
        eventCode: "BOOK-RACE",
        name: "Limited Show",
        venue: "Club",
        category: "concert",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 3000,
        seatsAvailable: 5,
      },
    });

    // 4 concurrent requests each wanting 2 tickets (8 total requested, only 5 available -> max 2 succeed)
    const responses = await Promise.all(
      users.map(({ token }) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set("Authorization", `Bearer ${token}`)
          .send({ tickets: 2 })
      )
    );

    const successes = responses.filter((r) => r.status === 201);
    const failures = responses.filter((r) => r.status === 400);

    expect(successes).toHaveLength(2);
    expect(failures).toHaveLength(2);

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent!.seatsAvailable).toBe(1);

    const bookings = await prisma.booking.findMany({ where: { eventId: event.id } });
    expect(bookings).toHaveLength(2);
  });
});
