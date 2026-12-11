import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createTestUser, futureDateIso, pastDateIso } from "./helpers/auth.js";
import { getPrismaClient } from "./helpers/db.js";

describe("GET /api/events", () => {
  const app = createApp();

  it("requires authentication", async () => {
    const response = await request(app).get("/api/events");
    expect(response.status).toBe(401);
  });

  it("returns an empty array when no upcoming events exist", async () => {
    const { token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    await prisma.event.create({
      data: {
        eventCode: "PAST-01",
        name: "Past Event",
        venue: "Old Hall",
        category: "concert",
        dateTime: new Date(pastDateIso(5)),
        ticketPrice: 2500,
        seatsAvailable: 10,
      },
    });

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("returns upcoming events sorted by dateTime ascending and excludes past/started events", async () => {
    const { token } = await createTestUser({ role: "USER" });
    const prisma = getPrismaClient();

    const laterDate = new Date(futureDateIso(72));
    const soonerDate = new Date(futureDateIso(12));
    const pastDate = new Date(pastDateIso(1));

    await prisma.event.createMany({
      data: [
        {
          eventCode: "EVT-LATER",
          name: "Later Concert",
          venue: "Arena B",
          category: "concert",
          dateTime: laterDate,
          ticketPrice: 7550,
          seatsAvailable: 100,
        },
        {
          eventCode: "EVT-PAST",
          name: "Past Concert",
          venue: "Arena C",
          category: "concert",
          dateTime: pastDate,
          ticketPrice: 5000,
          seatsAvailable: 10,
        },
        {
          eventCode: "EVT-SOONER",
          name: "Sooner Conference",
          venue: "Hall A",
          category: "conference",
          dateTime: soonerDate,
          ticketPrice: 3000,
          seatsAvailable: 50,
        },
      ],
    });

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0]).toMatchObject({
      eventCode: "EVT-SOONER",
      ticketPrice: 30,
    });
    expect(response.body[1]).toMatchObject({
      eventCode: "EVT-LATER",
      ticketPrice: 75.5,
    });
  });
});
