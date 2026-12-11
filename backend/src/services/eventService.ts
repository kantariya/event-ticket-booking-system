import { toMinorUnits } from "../domain/currency.js";
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from "../domain/errors.js";
import { toEventDto, type EventDto } from "../domain/models.js";
import type { IEventRepository } from "../repositories/interfaces.js";

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface UpdateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}

export interface SearchEventsInput {
  name?: string;
  venue?: string;
  category?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export class EventService {
  constructor(private readonly eventRepository: IEventRepository) {}

  async createEvent(input: CreateEventInput): Promise<EventDto> {
    const eventCode = input.eventCode.trim();
    const existing = await this.eventRepository.findByEventCode(eventCode);
    if (existing) {
      throw new ConflictError("Event code already exists");
    }

    const created = await this.eventRepository.create({
      eventCode,
      name: input.name.trim(),
      venue: input.venue.trim(),
      category: input.category.trim(),
      dateTime: input.dateTime,
      ticketPriceCents: toMinorUnits(input.ticketPrice),
      seatsAvailable: input.seatsAvailable,
    });

    return toEventDto(created);
  }

  async listUpcomingEvents(now: Date = new Date()): Promise<EventDto[]> {
    const events = await this.eventRepository.findUpcoming(now);
    return events.map(toEventDto);
  }

  async searchEvents(
    input: SearchEventsInput,
    now: Date = new Date()
  ): Promise<EventDto[]> {
    if (input.dateFrom && input.dateTo && input.dateFrom > input.dateTo) {
      throw new BadRequestError("dateFrom cannot be later than dateTo");
    }

    if (
      input.minPrice !== undefined &&
      input.maxPrice !== undefined &&
      input.minPrice > input.maxPrice
    ) {
      throw new BadRequestError("minPrice cannot be greater than maxPrice");
    }

    const events = await this.eventRepository.search({
      now,
      name: input.name?.trim() || undefined,
      venue: input.venue?.trim() || undefined,
      category: input.category?.trim() || undefined,
      dateFrom: input.dateFrom,
      dateTo: input.dateTo,
      minPriceCents:
        input.minPrice !== undefined ? toMinorUnits(input.minPrice) : undefined,
      maxPriceCents:
        input.maxPrice !== undefined ? toMinorUnits(input.maxPrice) : undefined,
    });

    return events.map(toEventDto);
  }

  async updateEvent(id: string, input: UpdateEventInput): Promise<EventDto> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError("Event not found");
    }

    const nextCode = input.eventCode?.trim();
    if (nextCode && nextCode !== existing.eventCode) {
      const codeOwner = await this.eventRepository.findByEventCode(nextCode);
      if (codeOwner && codeOwner.id !== id) {
        throw new ConflictError("Event code already exists");
      }
    }

    const updated = await this.eventRepository.update(id, {
      eventCode: nextCode,
      name: input.name?.trim(),
      venue: input.venue?.trim(),
      category: input.category?.trim(),
      dateTime: input.dateTime,
      ticketPriceCents:
        input.ticketPrice !== undefined
          ? toMinorUnits(input.ticketPrice)
          : undefined,
      seatsAvailable: input.seatsAvailable,
    });

    return toEventDto(updated);
  }

  async addSeats(id: string, seats: number): Promise<EventDto> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new BadRequestError("Seats must be a positive whole number");
    }

    const updated = await this.eventRepository.addSeats(id, seats);
    return toEventDto(updated);
  }

  async deleteEvent(id: string): Promise<void> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError("Event not found");
    }

    await this.eventRepository.delete(id);
  }
}
