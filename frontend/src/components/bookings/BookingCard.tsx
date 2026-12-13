import { Calendar, Clock, MapPin, Ticket, XCircle } from "lucide-react";
import type { BookingWithEventDto } from "../../types/api";
import { formatDateTime, isEventStarted } from "../../utils/format";
import { Button } from "../common/Button";
import { PriceDisplay } from "../common/PriceDisplay";
import { StatusBadge } from "../common/StatusBadge";
import { getCategoryVisual } from "../events/categoryMeta";

export interface BookingCardProps {
  booking: BookingWithEventDto;
  onRequestCancel: (booking: BookingWithEventDto) => void;
}

export function BookingCard({ booking, onRequestCancel }: BookingCardProps) {
  const { event } = booking;
  const visual = getCategoryVisual(event.category);
  const CategoryIcon = visual.icon;
  const started = isEventStarted(event.dateTime);
  const canCancel = booking.status === "CONFIRMED" && !started;

  return (
    <article className="rounded-2xl border border-border-subtle bg-bg-card p-5 sm:p-6 transition-colors hover:border-zinc-700">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-3 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-secondary px-2.5 py-0.5 text-xs font-medium capitalize text-text-primary">
              <CategoryIcon className={`h-3.5 w-3.5 ${visual.accentText}`} aria-hidden="true" />
              {event.category}
            </span>

            <StatusBadge
              tone={booking.status === "CONFIRMED" ? "success" : "neutral"}
              label={booking.status}
              icon={booking.status === "CONFIRMED" ? "confirmed" : "cancelled"}
            />

            <span className="text-xs font-mono text-text-secondary">
              Ref: {booking.id.slice(0, 8)}
            </span>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-text-primary truncate">
              {event.name}
            </h3>
            <p className="text-xs font-mono text-text-secondary mt-0.5">
              {event.eventCode}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-sm text-text-secondary">
            <p className="flex items-center gap-2 truncate">
              <MapPin className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              <span className="truncate">{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              <span>Event: {formatDateTime(event.dateTime)}</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              <span>Booked: {formatDateTime(booking.bookedAt)}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-border-subtle lg:pl-6 shrink-0">
          <div className="lg:text-right">
            <p className="text-xs text-text-secondary flex items-center lg:justify-end gap-1.5">
              <Ticket className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}
            </p>
            <PriceDisplay
              amount={booking.totalPrice}
              className="text-xl text-text-primary mt-0.5 block"
            />
          </div>

          {canCancel ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onRequestCancel(booking)}
              className="border-error/40 text-error hover:bg-error/10 hover:text-error"
            >
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Cancel Booking
            </Button>
          ) : (
            <span className="text-xs text-text-secondary">
              {booking.status === "CANCELLED"
                ? "Booking cancelled"
                : "Event already started"}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
