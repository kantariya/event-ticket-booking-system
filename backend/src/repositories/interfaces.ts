import type {
  BookingRecord,
  BookingWithEventRecord,
  EventRecord,
  UserRecord,
  UserRole,
} from "../domain/models.js";

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  create(input: CreateUserInput): Promise<UserRecord>;
}

export interface CreateEventRecordInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPriceCents: number;
  seatsAvailable: number;
}

export interface UpdateEventRecordInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: Date;
  ticketPriceCents?: number;
  seatsAvailable?: number;
}

export interface SearchEventsRepoFilter {
  now: Date;
  name?: string;
  venue?: string;
  category?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minPriceCents?: number;
  maxPriceCents?: number;
}

export interface IEventRepository {
  findById(id: string): Promise<EventRecord | null>;
  findByEventCode(eventCode: string): Promise<EventRecord | null>;
  findUpcoming(now: Date): Promise<EventRecord[]>;
  search(filter: SearchEventsRepoFilter): Promise<EventRecord[]>;
  create(input: CreateEventRecordInput): Promise<EventRecord>;
  update(id: string, input: UpdateEventRecordInput): Promise<EventRecord>;
  addSeats(id: string, seats: number): Promise<EventRecord>;
  delete(id: string): Promise<void>;
}

export interface BookTicketsInput {
  userId: string;
  eventId: string;
  tickets: number;
  now: Date;
}

export interface CancelBookingInput {
  bookingId: string;
  userId: string;
  now: Date;
}

export interface IBookingRepository {
  bookTickets(input: BookTicketsInput): Promise<BookingRecord>;
  findByUserId(userId: string): Promise<BookingWithEventRecord[]>;
  cancelBooking(input: CancelBookingInput): Promise<BookingRecord>;
}
