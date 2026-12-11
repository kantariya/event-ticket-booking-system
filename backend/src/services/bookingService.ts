import { BadRequestError } from "../domain/errors.js";
import {
  toBookingDto,
  toBookingWithEventDto,
  type BookingDto,
  type BookingWithEventDto,
} from "../domain/models.js";
import type { IBookingRepository } from "../repositories/interfaces.js";

export class BookingService {
  constructor(private readonly bookingRepository: IBookingRepository) {}

  async bookTickets(
    userId: string,
    eventId: string,
    tickets: number,
    now: Date = new Date()
  ): Promise<BookingDto> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new BadRequestError("Tickets must be a whole number of at least 1");
    }

    const booking = await this.bookingRepository.bookTickets({
      userId,
      eventId,
      tickets,
      now,
    });

    return toBookingDto(booking);
  }

  async getUserBookings(userId: string): Promise<BookingWithEventDto[]> {
    const bookings = await this.bookingRepository.findByUserId(userId);
    return bookings.map(toBookingWithEventDto);
  }

  async cancelBooking(
    userId: string,
    bookingId: string,
    now: Date = new Date()
  ): Promise<BookingDto> {
    const cancelled = await this.bookingRepository.cancelBooking({
      bookingId,
      userId,
      now,
    });

    return toBookingDto(cancelled);
  }
}
