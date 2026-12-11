import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createTestUser, futureDateIso } from "./helpers/auth.js";
import { getPrismaClient } from "./helpers/db.js";

describe("PUT /api/events/:id", () => {
  const app = createApp();

  it("allows an admin to update event details while retaining existing eventCode", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const prisma = getPrismaClient();

    const created = await prisma.event.create({
      data: {
        eventCode: "UPD-01",
        name: "Original Concert",
        venue: "Old Venue",
        category: "concert",
        dateTime: new Date(futureDateIso(48)),
        ticketPrice: 5000,
        seatsAvailable: 100,
      },
    });

    const newDate = futureDateIso(72);
    const response = await request(app)
      .put(`/api/events/${created.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "UPD-01",
        name: "Updated Concert",
        venue: "New Arena",
        dateTime: newDate,
        ticketPrice: 89.5,
        seatsAvailable: 150,
      });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: created.id,
      eventCode: "UPD-01",
      name: "Updated Concert",
      venue: "New Arena",
      category: "concert",
      dateTime: newDate,
      ticketPrice: 89.5,
      seatsAvailable: 150,
    });
  });

  it("preserves historical booking prices when event ticketPrice changes", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const { user } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "HIST-01",
        name: "Price Change Event",
        venue: "Hall A",
        category: "conference",
        dateTime: new Date(futureDateIso(48)),
        ticketPrice: 4000,
        seatsAvailable: 50,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: 8000,
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketPrice: 99 });

    expect(response.status).toBe(200);
    expect(response.body.ticketPrice).toBe(99);

    const persistedBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
    });
    expect(persistedBooking!.totalPrice).toBe(8000);
  });

  it("rejects updating eventCode to one already used by another event with 409", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const prisma = getPrismaClient();

    const event1 = await prisma.event.create({
      data: {
        eventCode: "CODE-A",
        name: "Event A",
        venue: "Venue A",
        category: "concert",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 2000,
        seatsAvailable: 50,
      },
    });
    const event2 = await prisma.event.create({
      data: {
        eventCode: "CODE-B",
        name: "Event B",
        venue: "Venue B",
        category: "concert",
        dateTime: new Date(futureDateIso(48)),
        ticketPrice: 3000,
        seatsAvailable: 50,
      },
    });

    const response = await request(app)
      .put(`/api/events/${event2.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ eventCode: event1.eventCode });

    expect(response.status).toBe(409);
  });

  it("returns 404 for nonexistent event and 400 for invalid UUID or empty body", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });

    const notFound = await request(app)
      .put("/api/events/00000000-0000-4000-8000-000000000000")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Missing" });
    expect(notFound.status).toBe(404);

    const badId = await request(app)
      .put("/api/events/not-a-uuid")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Bad ID" });
    expect(badId.status).toBe(400);

    const emptyBody = await request(app)
      .put("/api/events/00000000-0000-4000-8000-000000000000")
      .set("Authorization", `Bearer ${token}`)
      .send({});
    expect(emptyBody.status).toBe(400);
  });

  it("rejects unauthenticated and non-admin update requests", async () => {
    const { token: userToken } = await createTestUser({ role: "USER" });
    const id = "00000000-0000-4000-8000-000000000000";

    const unauth = await request(app).put(`/api/events/${id}`).send({ name: "X" });
    expect(unauth.status).toBe(401);

    const forbidden = await request(app)
      .put(`/api/events/${id}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "X" });
    expect(forbidden.status).toBe(403);
  });
});
