import { describe, expect, it, vi } from "vitest";
import { fromMinorUnits, toMinorUnits } from "../src/domain/currency.js";
import { BadRequestError } from "../src/domain/errors.js";
import type { IBookingRepository, IEventRepository } from "../src/repositories/interfaces.js";
import { BookingService } from "../src/services/bookingService.js";
import { EventService } from "../src/services/eventService.js";

describe("Currency and service unit tests", () => {
  it("converts major currency amounts to and from integer minor units accurately", () => {
    expect(toMinorUnits(0)).toBe(0);
    expect(toMinorUnits(19.99)).toBe(1999);
    expect(toMinorUnits(149.97)).toBe(14997);
    expect(fromMinorUnits(14997)).toBe(149.97);

    expect(() => toMinorUnits(-1)).toThrow(BadRequestError);
    expect(() => toMinorUnits(10.999)).toThrow(BadRequestError);
    expect(() => toMinorUnits(Number.NaN)).toThrow(BadRequestError);
  });

  it("validates event search range invariants independently of Prisma", async () => {
    const repoMock: IEventRepository = {
      findById: vi.fn(),
      findByEventCode: vi.fn(),
      findUpcoming: vi.fn(),
      search: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      addSeats: vi.fn(),
      delete: vi.fn(),
    };
    const service = new EventService(repoMock);

    await expect(
      service.searchEvents({
        dateFrom: new Date("2026-12-20T00:00:00.000Z"),
        dateTo: new Date("2026-12-19T00:00:00.000Z"),
      })
    ).rejects.toThrow(BadRequestError);

    await expect(
      service.searchEvents({ minPrice: 50, maxPrice: 25 })
    ).rejects.toThrow(BadRequestError);

    expect(repoMock.search).not.toHaveBeenCalled();
  });

  it("validates booking ticket quantity and addSeats quantity independently of Prisma", async () => {
    const bookingRepoMock: IBookingRepository = {
      bookTickets: vi.fn(),
      findByUserId: vi.fn(),
      cancelBooking: vi.fn(),
    };
    const bookingService = new BookingService(bookingRepoMock);

    await expect(bookingService.bookTickets("u1", "e1", 0)).rejects.toThrow(
      BadRequestError
    );
    await expect(bookingService.bookTickets("u1", "e1", 1.5)).rejects.toThrow(
      BadRequestError
    );
    expect(bookingRepoMock.bookTickets).not.toHaveBeenCalled();

    const eventRepoMock: IEventRepository = {
      findById: vi.fn(),
      findByEventCode: vi.fn(),
      findUpcoming: vi.fn(),
      search: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      addSeats: vi.fn(),
      delete: vi.fn(),
    };
    const eventService = new EventService(eventRepoMock);
    await expect(eventService.addSeats("e1", 0)).rejects.toThrow(BadRequestError);
    expect(eventRepoMock.addSeats).not.toHaveBeenCalled();
  });
});
