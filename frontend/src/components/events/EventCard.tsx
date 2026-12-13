import type { EventDto } from "../../types/api";

export function EventCard({
  event,
}: {
  event: EventDto;
  onBook: (event: EventDto) => void;
}) {
  return <div>{event.name}</div>;
}
