import { toMinorUnits } from "../domain/currency.js";
import { ConflictError } from "../domain/errors.js";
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
}
