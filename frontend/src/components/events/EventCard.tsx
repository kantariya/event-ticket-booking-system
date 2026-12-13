import { Calendar, MapPin, Ticket, Users } from "lucide-react";
import type { EventDto } from "../../types/api";
import { formatDateTime, getEventAvailability } from "../../utils/format";
import { Button } from "../common/Button";
import { PriceDisplay } from "../common/PriceDisplay";
import { StatusBadge } from "../common/StatusBadge";
import { getCategoryVisual } from "./categoryMeta";

export interface EventCardProps {
  event: EventDto;
  onBook: (event: EventDto) => void;
}

export function EventCard({ event, onBook }: EventCardProps) {
  const visual = getCategoryVisual(event.category);
  const CategoryIcon = visual.icon;
  const availability = getEventAvailability(event.seatsAvailable, event.dateTime);

  const badgeTone =
    availability.kind === "AVAILABLE"
      ? "success"
      : availability.kind === "SELLING_FAST"
        ? "warning"
        : availability.kind === "SOLD_OUT"
          ? "error"
          : "neutral";

  const badgeIcon =
    availability.kind === "AVAILABLE"
      ? "available"
      : availability.kind === "SELLING_FAST"
        ? "fast"
        : availability.kind === "SOLD_OUT"
          ? "soldout"
          : "started";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-card transition-all duration-200 hover:border-zinc-600 hover:-translate-y-0.5 shadow-sm">
      <div
        className={`relative h-32 bg-gradient-to-br ${visual.gradient} p-4 flex flex-col justify-between border-b border-border-subtle`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-2 opacity-15 transition-transform duration-300 group-hover:scale-105"
        >
          <CategoryIcon className="h-20 w-20 text-white" />
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-bg-primary/70 border border-white/10 px-2.5 py-1 text-xs font-medium capitalize text-text-primary backdrop-blur-xs">
            <CategoryIcon className={`h-3.5 w-3.5 ${visual.accentText}`} aria-hidden="true" />
            {event.category}
          </span>

          <StatusBadge
            tone={badgeTone}
            label={availability.label}
            icon={badgeIcon}
          />
        </div>

        <p className="relative z-10 text-xs font-mono text-text-secondary">
          {event.eventCode}
        </p>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 space-y-5">
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-text-primary leading-snug line-clamp-2">
            {event.name}
          </h3>

          <div className="space-y-2 text-sm text-text-secondary">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              <span className="truncate">{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              <span>{formatDateTime(event.dateTime)}</span>
            </p>
            <p className="flex items-center gap-2">
              <Users className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              <span>
                {event.seatsAvailable}{" "}
                {event.seatsAvailable === 1 ? "seat" : "seats"} available
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-border-subtle">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-text-secondary">
              Ticket price
            </p>
            <PriceDisplay
              amount={event.ticketPrice}
              className="text-xl text-text-primary"
            />
          </div>

          <Button
            size="md"
            disabled={!availability.canBook}
            onClick={() => onBook(event)}
          >
            <Ticket className="h-4 w-4" aria-hidden="true" />
            {availability.canBook ? "Book Tickets" : availability.label}
          </Button>
        </div>
      </div>
    </article>
  );
}
