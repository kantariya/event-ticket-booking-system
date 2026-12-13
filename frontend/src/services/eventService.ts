import type {
  EventDto,
  EventSearchFilters,
  CreateEventRequest,
  UpdateEventRequest,
  AddSeatsRequest,
} from "../types/api";

export async function fetchUpcomingEvents(_signal?: AbortSignal): Promise<EventDto[]> {
  throw new Error("Not implemented");
}

export async function searchEvents(
  _filters: EventSearchFilters,
  _signal?: AbortSignal
): Promise<EventDto[]> {
  throw new Error("Not implemented");
}

export async function createEvent(_payload: CreateEventRequest): Promise<EventDto> {
  throw new Error("Not implemented");
}

export async function updateEvent(
  _eventId: string,
  _payload: UpdateEventRequest
): Promise<EventDto> {
  throw new Error("Not implemented");
}

export async function deleteEvent(_eventId: string): Promise<void> {
  throw new Error("Not implemented");
}

export async function addEventSeats(
  _eventId: string,
  _payload: AddSeatsRequest
): Promise<EventDto> {
  throw new Error("Not implemented");
}
