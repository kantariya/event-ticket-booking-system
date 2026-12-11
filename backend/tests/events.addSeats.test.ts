import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createTestUser, futureDateIso } from "./helpers/auth.js";
import { getPrismaClient } from "./helpers/db.js";

describe("POST /api/events/:id/add-seats", () => {
  const app = createApp();

  it("allows an admin to atomically add seats and returns the updated event", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "SEAT-01",
        name: "Expandable Event",
        venue: "Main Hall",
        category: "conference",
        dateTime: new Date(futureDateIso(48)),
        ticketPrice: 4000,
        seatsAvailable: 10,
      },
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${token}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: event.id,
      seatsAvailable: 60,
      ticketPrice: 40,
    });

    const persisted = await prisma.event.findUnique({ where: { id: event.id } });
    expect(persisted!.seatsAvailable).toBe(60);
  });

  it("handles concurrent add-seats requests atomically without lost updates", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "SEAT-RACE",
        name: "Concurrent Seat Event",
        venue: "Main Hall",
        category: "conference",
        dateTime: new Date(futureDateIso(48)),
        ticketPrice: 4000,
        seatsAvailable: 10,
      },
    });

    const [r1, r2, r3] = await Promise.all([
      request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Authorization", `Bearer ${token}`)
        .send({ seats: 15 }),
      request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Authorization", `Bearer ${token}`)
        .send({ seats: 20 }),
      request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Authorization", `Bearer ${token}`)
        .send({ seats: 5 }),
    ]);

    expect([r1.status, r2.status, r3.status]).toEqual([200, 200, 200]);

    const persisted = await prisma.event.findUnique({ where: { id: event.id } });
    expect(persisted!.seatsAvailable).toBe(50);
  });

  it("rejects invalid seat quantities with 400", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const prisma = getPrismaClient();

    const event = await prisma.event.create({
      data: {
        eventCode: "SEAT-VAL",
        name: "Seat Validation",
        venue: "Hall",
        category: "concert",
        dateTime: new Date(futureDateIso(24)),
        ticketPrice: 2000,
        seatsAvailable: 10,
      },
    });

    for (const payload of [{ seats: 0 }, { seats: -5 }, { seats: 2.5 }, {}]) {
      const res = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set("Authorization", `Bearer ${token}`)
        .send(payload);
      expect(res.status).toBe(400);
    }
  });

  it("returns 404 for nonexistent event and enforces admin authorization", async () => {
    const { token: adminToken } = await createTestUser({ role: "ADMIN" });
    const { token: userToken } = await createTestUser({ role: "USER" });
    const id = "00000000-0000-4000-8000-000000000000";

    const notFound = await request(app)
      .post(`/api/events/${id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 10 });
    expect(notFound.status).toBe(404);

    const unauth = await request(app)
      .post(`/api/events/${id}/add-seats`)
      .send({ seats: 10 });
    expect(unauth.status).toBe(401);

    const forbidden = await request(app)
      .post(`/api/events/${id}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 10 });
    expect(forbidden.status).toBe(403);
  });
});
