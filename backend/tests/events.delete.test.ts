import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createTestUser, futureDateIso } from "./helpers/auth.js";
import { getPrismaClient } from "./helpers/db.js";

describe("DELETE /api/events/:id", () => {
  const app = createApp();

  it("allows an admin to delete an event without bookings and returns 204", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "DEL-01",
        name: "Deletable Event",
        venue: "Hall A",
        category: "concert",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 3000,
        seatsAvailable: 50,
      },
    });

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe("");

    const persisted = await prisma.event.findUnique({ where: { id: event.id } });
    expect(persisted).toBeNull();
  });

  it("returns 409 and preserves booking history when bookings exist for the event", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const { user } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "DEL-LOCKED",
        name: "Booked Event",
        venue: "Hall B",
        category: "conference",
        dateTime: new Date(futureDateIso(48)),
        ticketPrice: 5000,
        seatsAvailable: 48,
      },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: 10000,
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(409);

    const persistedEvent = await prisma.event.findUnique({ where: { id: event.id } });
    const persistedBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
    });
    expect(persistedEvent).not.toBeNull();
    expect(persistedBooking).not.toBeNull();
  });

  it("returns 404 for nonexistent event and 400 for invalid UUID", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });

    const notFound = await request(app)
      .delete("/api/events/00000000-0000-4000-8000-000000000000")
      .set("Authorization", `Bearer ${token}`);
    expect(notFound.status).toBe(404);

    const badId = await request(app)
      .delete("/api/events/invalid-id")
      .set("Authorization", `Bearer ${token}`);
    expect(badId.status).toBe(400);
  });

  it("rejects unauthenticated and non-admin delete requests", async () => {
    const { token: userToken } = await createTestUser({ role: "USER" });
    const id = "00000000-0000-4000-8000-000000000000";

    const unauth = await request(app).delete(`/api/events/${id}`);
    expect(unauth.status).toBe(401);

    const forbidden = await request(app)
      .delete(`/api/events/${id}`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);
  });
});
