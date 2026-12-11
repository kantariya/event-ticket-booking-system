import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createTestUser, futureDateIso, pastDateIso } from "./helpers/auth.js";
import { getPrismaClient } from "./helpers/db.js";

describe("POST /api/bookings/:id/cancel", () => {
  const app = createApp();

  it("requires authentication", async () => {
    const response = await request(app).post(
      "/api/bookings/00000000-0000-4000-8000-000000000000/cancel"
    );
    expect(response.status).toBe(401);
  });

  it("allows the booking owner to cancel before event start and restores seats atomically", async () => {
    const { user, token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "CAN-01",
        name: "Theatre Play",
        venue: "Royal Theatre",
        category: "theatre",
        dateTime: new Date(futureDateIso(48)),
        ticketPrice: 4500,
        seatsAvailable: 17,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 3,
        totalPrice: 13500,
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: booking.id,
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      totalPrice: 135,
      status: "CANCELLED",
    });

    const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(updatedEvent!.seatsAvailable).toBe(20);

    const updatedBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
    });
    expect(updatedBooking!.status).toBe("CANCELLED");
  });

  it("returns 404 for nonexistent booking and 400 for invalid UUID", async () => {
    const { token } = await createTestUser({ role: "USER" });

    const notFound = await request(app)
      .post("/api/bookings/00000000-0000-4000-8000-000000000000/cancel")
      .set("Authorization", `Bearer ${token}`);
    expect(notFound.status).toBe(404);

    const badId = await request(app)
      .post("/api/bookings/not-a-uuid/cancel")
      .set("Authorization", `Bearer ${token}`);
    expect(badId.status).toBe(400);
  });

  it("rejects cancellation by another user with 403 without modifying state", async () => {
    const { user: owner } = await createTestUser({ email: "owner@example.com" });
    const { token: otherToken } = await createTestUser({ email: "other@example.com" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "CAN-OWN",
        name: "Owned Event",
        venue: "Hall",
        category: "concert",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 2000,
        seatsAvailable: 10,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: owner.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: 4000,
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${otherToken}`);

    expect(response.status).toBe(403);

    const persistedBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
    });
    const persistedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(persistedBooking!.status).toBe("CONFIRMED");
    expect(persistedEvent!.seatsAvailable).toBe(10);
  });

  it("rejects cancellation at or after event start time without modifying state", async () => {
    const { user, token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const pastEvent = await prisma.event.create({
      data: {
        eventCode: "CAN-PAST",
        name: "Started Event",
        venue: "Arena",
        category: "sports",
        dateTime: new Date(pastDateIso(1)),
        ticketPrice: 3000,
        seatsAvailable: 5,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: pastEvent.id,
        tickets: 2,
        totalPrice: 6000,
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);

    const persistedBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
    });
    const persistedEvent = await prisma.event.findUnique({
      where: { id: pastEvent.id },
    });
    expect(persistedBooking!.status).toBe("CONFIRMED");
    expect(persistedEvent!.seatsAvailable).toBe(5);
  });

  it("rejects duplicate cancellation with 409 without restoring seats twice", async () => {
    const { user, token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "CAN-DUP",
        name: "Concert",
        venue: "Club",
        category: "concert",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 2000,
        seatsAvailable: 8,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: 4000,
        status: "CONFIRMED",
      },
    });

    const first = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);
    expect(first.status).toBe(200);

    const second = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);
    expect(second.status).toBe(409);

    const persistedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(persistedEvent!.seatsAvailable).toBe(10);
  });

  it("prevents concurrent cancellation requests from restoring seats multiple times", async () => {
    const { user, token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "CAN-RACE",
        name: "Race Concert",
        venue: "Hall",
        category: "concert",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 2500,
        seatsAvailable: 5,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 4,
        totalPrice: 10000,
        status: "CONFIRMED",
      },
    });

    const [r1, r2, r3] = await Promise.all([
      request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Authorization", `Bearer ${token}`),
      request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Authorization", `Bearer ${token}`),
      request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set("Authorization", `Bearer ${token}`),
    ]);

    const statuses = [r1.status, r2.status, r3.status].sort();
    expect(statuses).toEqual([200, 409, 409]);

    const persistedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    expect(persistedEvent!.seatsAvailable).toBe(9);
  });
});
