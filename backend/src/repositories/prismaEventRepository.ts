import { Prisma, type Event as PrismaEvent, type PrismaClient } from "@prisma/client";
import { ConflictError } from "../domain/errors.js";
import type { EventRecord } from "../domain/models.js";
import type {
  CreateEventRecordInput,
  IEventRepository,
  SearchEventsRepoFilter,
} from "./interfaces.js";

export function mapPrismaEvent(record: PrismaEvent): EventRecord {
  return {
    id: record.id,
    eventCode: record.eventCode,
    name: record.name,
    venue: record.venue,
    category: record.category,
    dateTime: record.dateTime,
    ticketPriceCents: record.ticketPrice,
    seatsAvailable: record.seatsAvailable,
    createdAt: record.createdAt,
  };
}

export class PrismaEventRepository implements IEventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEventCode(eventCode: string): Promise<EventRecord | null> {
    const found = await this.prisma.event.findUnique({
      where: { eventCode },
    });
    return found ? mapPrismaEvent(found) : null;
  }

  async findUpcoming(now: Date): Promise<EventRecord[]> {
    const records = await this.prisma.event.findMany({
      where: {
        dateTime: { gt: now },
      },
      orderBy: {
        dateTime: "asc",
      },
    });
    return records.map(mapPrismaEvent);
  }

  async search(filter: SearchEventsRepoFilter): Promise<EventRecord[]> {
    const dateTimeFilter: Prisma.DateTimeFilter = {
      gt: filter.now,
    };
    if (filter.dateFrom) {
      dateTimeFilter.gte = filter.dateFrom;
    }
    if (filter.dateTo) {
      dateTimeFilter.lte = filter.dateTo;
    }

    const ticketPriceFilter: Prisma.IntFilter = {};
    if (filter.minPriceCents !== undefined) {
      ticketPriceFilter.gte = filter.minPriceCents;
    }
    if (filter.maxPriceCents !== undefined) {
      ticketPriceFilter.lte = filter.maxPriceCents;
    }

    const records = await this.prisma.event.findMany({
      where: {
        dateTime: dateTimeFilter,
        ...(filter.minPriceCents !== undefined || filter.maxPriceCents !== undefined
          ? { ticketPrice: ticketPriceFilter }
          : {}),
        ...(filter.name ? { name: { contains: filter.name } } : {}),
        ...(filter.venue ? { venue: { contains: filter.venue } } : {}),
      },
      orderBy: {
        dateTime: "asc",
      },
    });

    const mapped = records.map(mapPrismaEvent);
    if (!filter.category) {
      return mapped;
    }

    const targetCategory = filter.category.toLowerCase();
    return mapped.filter((event) => event.category.toLowerCase() === targetCategory);
  }

  async create(input: CreateEventRecordInput): Promise<EventRecord> {
    try {
      const created = await this.prisma.event.create({
        data: {
          eventCode: input.eventCode,
          name: input.name,
          venue: input.venue,
          category: input.category,
          dateTime: input.dateTime,
          ticketPrice: input.ticketPriceCents,
          seatsAvailable: input.seatsAvailable,
        },
      });
      return mapPrismaEvent(created);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError("Event code already exists");
      }
      throw error;
    }
  }
}
