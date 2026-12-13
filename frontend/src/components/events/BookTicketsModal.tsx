import { Calendar, CheckCircle2, MapPin, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../context/ToastContext";
import { ApiError } from "../../services/apiClient";
import { bookEventTickets } from "../../services/bookingService";
import type { BookingDto, EventDto } from "../../types/api";
import { formatDateTime, formatPrice } from "../../utils/format";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";
import { PriceDisplay } from "../common/PriceDisplay";
import { QuantitySelector } from "../common/QuantitySelector";

export interface BookTicketsModalProps {
  event: EventDto | null;
  onClose: () => void;
  onBooked: () => void;
}

export function BookTicketsModal({
  event,
  onClose,
  onBooked,
}: BookTicketsModalProps) {
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<BookingDto | null>(null);

  useEffect(() => {
    setQuantity(1);
    setError(null);
    setConfirmed(null);
    setSubmitting(false);
  }, [event?.id]);

  if (!event) {
    return null;
  }

  const maxSeats = Math.max(1, event.seatsAvailable);
  const displayedTotal = (Math.round(event.ticketPrice * 100) * quantity) / 100;

  const handleConfirm = async () => {
    if (submitting || event.seatsAvailable < 1) {
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const booking = await bookEventTickets(event.id, { tickets: quantity });
      setConfirmed(booking);
      showToast(
        `Booked ${booking.tickets} ${booking.tickets === 1 ? "ticket" : "tickets"} for ${event.name}.`,
        "success"
      );
      onBooked();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to complete booking. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(event)}
      onClose={onClose}
      title={confirmed ? "Booking confirmed" : "Book tickets"}
      description={
        confirmed
          ? "Your reservation is confirmed and added to your bookings."
          : "Select your ticket quantity and review the total before confirming."
      }
      disableClose={submitting}
    >
      {confirmed ? (
        <div className="space-y-5">
          <div className="rounded-xl border border-success/40 bg-success/10 p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-text-primary">{event.name}</p>
              <p className="text-text-secondary">
                {confirmed.tickets}{" "}
                {confirmed.tickets === 1 ? "ticket" : "tickets"} • Total paid:{" "}
                <PriceDisplay
                  amount={confirmed.totalPrice}
                  className="text-text-primary"
                />
              </p>
              <p className="text-xs font-mono text-text-secondary">
                Booking ref: {confirmed.id}
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <Button variant="secondary" onClick={onClose}>
              Done
            </Button>
            <Link to="/my-bookings">
              <Button className="w-full sm:w-auto">
                <Ticket className="h-4 w-4" aria-hidden="true" />
                View My Bookings
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-4 space-y-2">
            <h3 className="font-semibold text-text-primary">{event.name}</h3>
            <p className="flex items-center gap-2 text-sm text-text-secondary">
              <MapPin className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              <span>{event.venue}</span>
            </p>
            <p className="flex items-center gap-2 text-sm text-text-secondary">
              <Calendar className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
              <span>{formatDateTime(event.dateTime)}</span>
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-border-subtle text-sm">
              <span className="text-text-secondary">
                {event.seatsAvailable}{" "}
                {event.seatsAvailable === 1 ? "seat" : "seats"} available
              </span>
              <span className="font-medium text-text-primary">
                {formatPrice(event.ticketPrice)} / ticket
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-text-primary">
                Ticket quantity
              </p>
              <p className="text-xs text-text-secondary">
                Max {event.seatsAvailable} available
              </p>
            </div>

            <QuantitySelector
              value={quantity}
              min={1}
              max={maxSeats}
              disabled={submitting || event.seatsAvailable < 1}
              onChange={setQuantity}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border-subtle bg-bg-elevated/60 px-4 py-3">
            <span className="text-sm font-medium text-text-secondary">
              Total price
            </span>
            <span
              data-testid="booking-total"
              className="text-xl font-bold tabular-nums text-text-primary"
            >
              {formatPrice(displayedTotal)}
            </span>
          </div>

          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-error/40 bg-error/10 px-3.5 py-2.5 text-sm text-error"
            >
              {error}
            </div>
          ) : null}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              loading={submitting}
              disabled={event.seatsAvailable < 1}
              onClick={handleConfirm}
            >
              Confirm Booking
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
