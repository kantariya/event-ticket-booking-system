const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatPrice(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }
  return dateTimeFormatter.format(date);
}

export function isEventStarted(isoDate: string, now = Date.now()): boolean {
  const time = new Date(isoDate).getTime();
  return Number.isNaN(time) || time <= now;
}

export type AvailabilityKind = "AVAILABLE" | "SELLING_FAST" | "SOLD_OUT" | "STARTED";

export const SELLING_FAST_THRESHOLD = 10;

export function getEventAvailability(
  seatsAvailable: number,
  dateTime: string,
  now = Date.now()
): {
  kind: AvailabilityKind;
  label: string;
  canBook: boolean;
} {
  if (isEventStarted(dateTime, now)) {
    return { kind: "STARTED", label: "Event started", canBook: false };
  }
  if (seatsAvailable <= 0) {
    return { kind: "SOLD_OUT", label: "Sold out", canBook: false };
  }
  if (seatsAvailable <= SELLING_FAST_THRESHOLD) {
    return { kind: "SELLING_FAST", label: "Selling fast", canBook: true };
  }
  return { kind: "AVAILABLE", label: "Available", canBook: true };
}

export function toLocalDateTimeInputValue(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function localDateTimeInputToIso(localValue: string): string {
  const date = new Date(localValue);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toISOString();
}
