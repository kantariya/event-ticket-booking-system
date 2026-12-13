import type { BookingWithEventDto } from "../../types/api";

export function BookingCard({
  booking,
}: {
  booking: BookingWithEventDto;
  onRequestCancel: (booking: BookingWithEventDto) => void;
}) {
  return <div>{booking.event.name}</div>;
}
