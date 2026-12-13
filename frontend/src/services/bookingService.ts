import type {
  BookingDto,
  BookingWithEventDto,
  BookTicketsRequest,
} from "../types/api";
import { apiRequest } from "./apiClient";

export function bookEventTickets(
  eventId: string,
  payload: BookTicketsRequest
): Promise<BookingDto> {
  return apiRequest<BookingDto>(`/events/${eventId}/book`, {
    method: "POST",
    body: payload,
  });
}

export function fetchMyBookings(
  signal?: AbortSignal
): Promise<BookingWithEventDto[]> {
  return apiRequest<BookingWithEventDto[]>("/bookings/me", { signal });
}

export function cancelBooking(bookingId: string): Promise<BookingDto> {
  return apiRequest<BookingDto>(`/bookings/${bookingId}/cancel`, {
    method: "POST",
  });
}
