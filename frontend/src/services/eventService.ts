import type {
  AddSeatsRequest,
  CreateEventRequest,
  EventDto,
  EventSearchFilters,
  UpdateEventRequest,
} from "../types/api";
import { apiRequest } from "./apiClient";

export function fetchUpcomingEvents(signal?: AbortSignal): Promise<EventDto[]> {
  return apiRequest<EventDto[]>("/events", { signal });
}

export function searchEvents(
  filters: EventSearchFilters,
  signal?: AbortSignal
): Promise<EventDto[]> {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (typeof value === "string" && value.trim().length > 0) {
      params.set(key, value.trim());
    }
  }

  const query = params.toString();
  const path = query ? `/events/search?${query}` : "/events/search";
  return apiRequest<EventDto[]>(path, { signal });
}

export function createEvent(payload: CreateEventRequest): Promise<EventDto> {
  return apiRequest<EventDto>("/events", {
    method: "POST",
    body: payload,
  });
}

export function updateEvent(
  eventId: string,
  payload: UpdateEventRequest
): Promise<EventDto> {
  return apiRequest<EventDto>(`/events/${eventId}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteEvent(eventId: string): Promise<void> {
  return apiRequest<void>(`/events/${eventId}`, {
    method: "DELETE",
  });
}

export function addEventSeats(
  eventId: string,
  payload: AddSeatsRequest
): Promise<EventDto> {
  return apiRequest<EventDto>(`/events/${eventId}/add-seats`, {
    method: "POST",
    body: payload,
  });
}
