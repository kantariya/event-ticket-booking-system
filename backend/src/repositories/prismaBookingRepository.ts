import type { Booking as PrismaBooking, PrismaClient } from "@prisma/client";
import { BadRequestError, NotFoundError } from "../domain/errors.js";
import type {
  BookingRecord,
  BookingWithEventRecord,
} from "../domain/models.js";
import type { BookTicketsInput, IBookingRepository } from "./interfaces.js";
import { mapPrismaEvent } from "./prismaEventRepository.js";

export function mapPrismaBooking(record: PrismaBooking): BookingRecord {
  return {
    id: record.id,
    userId: record.userId,
    eventId: record.eventId,
    tickets: record.tickets,
    totalPriceCents: record.totalPrice,
    status: record.status,
    bookedAt: record.bookedAt,
  };
}

export class PrismaBookingRepository implements IBookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async bookTickets(input: BookTicketsInput): Promise<BookingRecord> {
    return this.prisma.$transaction(async (tx) => {
      const reserved = await tx.event.updateMany({
        where: {
          id: input.eventId,
          dateTime: { gt: input.now },
          seatsAvailable: { gte: input.tickets },
        },
        data: {
          seatsAvailable: { decrement: input.tickets },
        },
      });

      if (reserved.count === 0) {
        const existing = await tx.event.findUnique({
          where: { id: input.eventId },
        });
        if (!existing) {
          throw new NotFoundError("Event not found");
        }
        if (existing.dateTime <= input.now) {
          throw new BadRequestError(
            "Cannot book an event that has already started or passed"
          );
        }
        throw new BadRequestError("Insufficient seats available");
      }

      const event = await tx.event.findUniqueOrThrow({
        where: { id: input.eventId },
      });

      const created = await tx.booking.create({
        data: {
          userId: input.userId,
          eventId: input.eventId,
          tickets: input.tickets,
          totalPrice: event.ticketPrice * input.tickets,
          status: "CONFIRMED",
          bookedAt: input.now,
        },
      });

      return mapPrismaBooking(created);
    });
  }

  async findByUserId(userId: string): Promise<BookingWithEventRecord[]> {
    const records = await this.prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: "desc" },
    });

    return records.map((record) => ({
      ...mapPrismaBooking(record),
      event: mapPrismaEvent(record.event),
    }));
  }
}
