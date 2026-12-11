import { fromMinorUnits } from "./currency.js";

export type UserRole = "USER" | "ADMIN";
export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

export interface EventRecord {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPriceCents: number;
  seatsAvailable: number;
  createdAt: Date;
}

export interface EventDto {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  createdAt: Date;
}

export interface BookingRecord {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPriceCents: number;
  status: BookingStatus;
  bookedAt: Date;
}

export interface BookingDto {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: Date;
}

export interface BookingWithEventRecord extends BookingRecord {
  event: EventRecord;
}

export interface BookingWithEventDto extends BookingDto {
  event: EventDto;
}

export function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function toEventDto(event: EventRecord): EventDto {
  return {
    id: event.id,
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: event.dateTime,
    ticketPrice: fromMinorUnits(event.ticketPriceCents),
    seatsAvailable: event.seatsAvailable,
    createdAt: event.createdAt,
  };
}

export function toBookingDto(booking: BookingRecord): BookingDto {
  return {
    id: booking.id,
    userId: booking.userId,
    eventId: booking.eventId,
    tickets: booking.tickets,
    totalPrice: fromMinorUnits(booking.totalPriceCents),
    status: booking.status,
    bookedAt: booking.bookedAt,
  };
}

export function toBookingWithEventDto(
  booking: BookingWithEventRecord
): BookingWithEventDto {
  return {
    ...toBookingDto(booking),
    event: toEventDto(booking.event),
  };
}
