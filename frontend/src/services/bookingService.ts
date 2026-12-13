import type {
  BookingDto,
  BookingWithEventDto,
  BookTicketsRequest,
} from "../types/api";

export async function bookEventTickets(
  _eventId: string,
  _payload: BookTicketsRequest
): Promise<BookingDto> {
  throw new Error("Not implemented");
}

export async function fetchMyBookings(_signal?: AbortSignal): Promise<BookingWithEventDto[]> {
  throw new Error("Not implemented");
}

export async function cancelBooking(_bookingId: string): Promise<BookingDto> {
  throw new Error("Not implemented");
}
