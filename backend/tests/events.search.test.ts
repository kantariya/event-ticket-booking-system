import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createTestUser, futureDateIso, pastDateIso } from "./helpers/auth.js";
import { getPrismaClient } from "./helpers/db.js";

describe("GET /api/events/search", () => {
  const app = createApp();

  async function seedSampleEvents() {
    const prisma = getPrismaClient();
    const d1 = new Date(futureDateIso(24));
    const d2 = new Date(futureDateIso(48));
    const d3 = new Date(futureDateIso(72));
    const dPast = new Date(pastDateIso(24));

    await prisma.event.createMany({
      data: [
        {
          eventCode: "CON-01",
          name: "Midnight Rock Concert",
          venue: "Grand Arena",
          category: "concert",
          dateTime: d1,
          ticketPrice: 5000, // 50.00
          seatsAvailable: 100,
        },
        {
          eventCode: "TECH-01",
          name: "Global TypeScript Conference",
          venue: "Grand Tech Hall",
          category: "conference",
          dateTime: d2,
          ticketPrice: 12000, // 120.00
          seatsAvailable: 200,
        },
        {
          eventCode: "SPORT-01",
          name: "City Derby Football",
          venue: "National Stadium",
          category: "sports",
          dateTime: d3,
          ticketPrice: 7500, // 75.00
          seatsAvailable: 300,
        },
        {
          eventCode: "PAST-01",
          name: "Past Rock Concert",
          venue: "Grand Arena",
          category: "concert",
          dateTime: dPast,
          ticketPrice: 5000,
          seatsAvailable: 50,
        },
      ],
    });

    return { d1, d2, d3 };
  }

  it("requires authentication", async () => {
    const response = await request(app).get("/api/events/search");
    expect(response.status).toBe(401);
  });

  it("supports case-insensitive partial matching for name and venue, and case-insensitive category", async () => {
    const { token } = await createTestUser();
    await seedSampleEvents();

    const byName = await request(app)
      .get("/api/events/search")
      .query({ name: "rock" })
      .set("Authorization", `Bearer ${token}`);
    expect(byName.status).toBe(200);
    expect(byName.body).toHaveLength(1);
    expect(byName.body[0].eventCode).toBe("CON-01");

    const byVenue = await request(app)
      .get("/api/events/search")
      .query({ venue: "grand" })
      .set("Authorization", `Bearer ${token}`);
    expect(byVenue.status).toBe(200);
    expect(byVenue.body.map((e: { eventCode: string }) => e.eventCode)).toEqual([
      "CON-01",
      "TECH-01",
    ]);

    const byCategory = await request(app)
      .get("/api/events/search")
      .query({ category: "CONFERENCE" })
      .set("Authorization", `Bearer ${token}`);
    expect(byCategory.status).toBe(200);
    expect(byCategory.body).toHaveLength(1);
    expect(byCategory.body[0].eventCode).toBe("TECH-01");
  });

  it("applies inclusive date and price range boundaries and combines multiple filters", async () => {
    const { token } = await createTestUser();
    const { d1, d2 } = await seedSampleEvents();

    const response = await request(app)
      .get("/api/events/search")
      .query({
        venue: "GRAND",
        dateFrom: d1.toISOString(),
        dateTo: d2.toISOString(),
        minPrice: "50",
        maxPrice: "120",
      })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.map((e: { eventCode: string }) => e.eventCode)).toEqual([
      "CON-01",
      "TECH-01",
    ]);

    const exactSingle = await request(app)
      .get("/api/events/search")
      .query({
        category: "sports",
        minPrice: "75",
        maxPrice: "75",
      })
      .set("Authorization", `Bearer ${token}`);
    expect(exactSingle.status).toBe(200);
    expect(exactSingle.body).toHaveLength(1);
    expect(exactSingle.body[0].eventCode).toBe("SPORT-01");
  });

  it("returns an empty array when no upcoming events match", async () => {
    const { token } = await createTestUser();
    await seedSampleEvents();

    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "theatre" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("rejects invalid filter values, inverted ranges, and unknown query params with 400", async () => {
    const { token } = await createTestUser();

    const badDate = await request(app)
      .get("/api/events/search")
      .query({ dateFrom: "not-a-date" })
      .set("Authorization", `Bearer ${token}`);
    expect(badDate.status).toBe(400);

    const invertedDate = await request(app)
      .get("/api/events/search")
      .query({
        dateFrom: futureDateIso(48),
        dateTo: futureDateIso(24),
      })
      .set("Authorization", `Bearer ${token}`);
    expect(invertedDate.status).toBe(400);

    const invertedPrice = await request(app)
      .get("/api/events/search")
      .query({ minPrice: "100", maxPrice: "50" })
      .set("Authorization", `Bearer ${token}`);
    expect(invertedPrice.status).toBe(400);

    const negativePrice = await request(app)
      .get("/api/events/search")
      .query({ minPrice: "-5" })
      .set("Authorization", `Bearer ${token}`);
    expect(negativePrice.status).toBe(400);

    const unknownParam = await request(app)
      .get("/api/events/search")
      .query({ unexpected: "value" })
      .set("Authorization", `Bearer ${token}`);
    expect(unknownParam.status).toBe(400);
  });
});
