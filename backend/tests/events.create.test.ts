import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createTestUser, futureDateIso } from "./helpers/auth.js";
import { getPrismaClient } from "./helpers/db.js";

describe("POST /api/events", () => {
  const app = createApp();

  it("allows an admin to create an event and stores price in minor currency units", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const eventDate = futureDateIso(48);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "CONF-2026-01",
        name: "Tech Summit 2026",
        venue: "Convention Center",
        category: "conference",
        dateTime: eventDate,
        ticketPrice: 49.99,
        seatsAvailable: 200,
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      eventCode: "CONF-2026-01",
      name: "Tech Summit 2026",
      venue: "Convention Center",
      category: "conference",
      dateTime: eventDate,
      ticketPrice: 49.99,
      seatsAvailable: 200,
    });
    expect(response.body.id).toBeTypeOf("string");
    expect(response.body.createdAt).toBeTypeOf("string");

    const prisma = getPrismaClient();
    const persisted = await prisma.event.findUnique({
      where: { eventCode: "CONF-2026-01" },
    });
    expect(persisted).not.toBeNull();
    expect(persisted!.ticketPrice).toBe(4999);
    expect(persisted!.seatsAvailable).toBe(200);
  });

  it("allows non-negative boundary values for seatsAvailable (0) and ticketPrice (0)", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "FREE-01",
        name: "Community Meetup",
        venue: "Town Hall",
        category: "conference",
        dateTime: futureDateIso(24),
        ticketPrice: 0,
        seatsAvailable: 0,
      });

    expect(response.status).toBe(201);
    expect(response.body.ticketPrice).toBe(0);
    expect(response.body.seatsAvailable).toBe(0);
  });

  it("rejects unauthenticated requests with 401", async () => {
    const response = await request(app).post("/api/events").send({
      eventCode: "UNAUTH-01",
      name: "Test Event",
      venue: "Hall A",
      category: "concert",
      dateTime: futureDateIso(24),
      ticketPrice: 20,
      seatsAvailable: 50,
    });

    expect(response.status).toBe(401);
  });

  it("rejects non-admin USER requests with 403", async () => {
    const { token } = await createTestUser({ role: "USER" });

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "FORBID-01",
        name: "Test Event",
        venue: "Hall A",
        category: "concert",
        dateTime: futureDateIso(24),
        ticketPrice: 20,
        seatsAvailable: 50,
      });

    expect(response.status).toBe(403);
  });

  it("rejects duplicate eventCode with 409", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });
    const payload = {
      eventCode: "DUP-01",
      name: "First Concert",
      venue: "Arena",
      category: "concert",
      dateTime: futureDateIso(24),
      ticketPrice: 100,
      seatsAvailable: 100,
    };

    const first = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send(payload);
    expect(first.status).toBe(201);

    const duplicate = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...payload, name: "Second Concert" });
    expect(duplicate.status).toBe(409);
  });

  it("rejects invalid date, negative or >2-decimal price, and invalid seat count with 400", async () => {
    const { token } = await createTestUser({ role: "ADMIN" });

    const invalidDate = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "BAD-DATE",
        name: "Bad Date",
        venue: "Arena",
        category: "concert",
        dateTime: "not-a-valid-date",
        ticketPrice: 10,
        seatsAvailable: 10,
      });
    expect(invalidDate.status).toBe(400);

    const negativePrice = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "BAD-PRICE",
        name: "Bad Price",
        venue: "Arena",
        category: "concert",
        dateTime: futureDateIso(24),
        ticketPrice: -10,
        seatsAvailable: 10,
      });
    expect(negativePrice.status).toBe(400);

    const threeDecimalPrice = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "BAD-DEC",
        name: "Bad Decimal",
        venue: "Arena",
        category: "concert",
        dateTime: futureDateIso(24),
        ticketPrice: 10.999,
        seatsAvailable: 10,
      });
    expect(threeDecimalPrice.status).toBe(400);

    const fractionalSeats = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        eventCode: "BAD-SEATS",
        name: "Bad Seats",
        venue: "Arena",
        category: "concert",
        dateTime: futureDateIso(24),
        ticketPrice: 10,
        seatsAvailable: 5.5,
      });
    expect(fractionalSeats.status).toBe(400);
  });
});
