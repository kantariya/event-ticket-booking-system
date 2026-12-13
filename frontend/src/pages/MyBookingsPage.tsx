import { Ticket } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BookingCard } from "../components/bookings/BookingCard";
import { Button } from "../components/common/Button";
import { ConfirmationDialog } from "../components/common/ConfirmationDialog";
import {
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
} from "../components/common/Feedback";
import { useToast } from "../context/ToastContext";
import { ApiError } from "../services/apiClient";
import { cancelBooking, fetchMyBookings } from "../services/bookingService";
import type { BookingWithEventDto } from "../types/api";
import { isEventStarted } from "../utils/format";

type BookingFilterTab = "ALL" | "CONFIRMED" | "CANCELLED";

export function MyBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingWithEventDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BookingFilterTab>("ALL");

  const [cancelTarget, setCancelTarget] = useState<BookingWithEventDto | null>(
    null
  );
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const loadBookings = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const data = await fetchMyBookings(controller.signal);
      if (!controller.signal.aborted) {
        setBookings(data);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (!controller.signal.aborted) {
        setError(
          err instanceof Error ? err.message : "Failed to load your bookings."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadBookings();
    return () => {
      abortRef.current?.abort();
    };
  }, [loadBookings]);

  const metrics = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter((b) => b.status === "CONFIRMED").length;
    const cancelled = bookings.filter((b) => b.status === "CANCELLED").length;
    const upcoming = bookings.filter(
      (b) => b.status === "CONFIRMED" && !isEventStarted(b.event.dateTime)
    ).length;
    return { total, confirmed, cancelled, upcoming };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeTab === "ALL") {
      return bookings;
    }
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancelling) {
      return;
    }
    setCancelError(null);
    setCancelling(true);
    try {
      await cancelBooking(cancelTarget.id);
      showToast(
        `Cancelled booking for ${cancelTarget.event.name}.`,
        "success"
      );
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      if (err instanceof ApiError) {
        setCancelError(err.message);
      } else {
        setCancelError("Failed to cancel booking. Please try again.");
      }
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        description="Track your ticket reservations, review historical totals, and manage upcoming cancellations."
        actions={
          <Link to="/events">
            <Button variant="secondary" size="sm">
              Browse Events
            </Button>
          </Link>
        }
      />

      {!loading && !error ? (
        <section
          aria-label="Booking summary"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
            <p className="text-xs text-text-secondary">Total Bookings</p>
            <p
              data-testid="metric-total-bookings"
              className="mt-1 text-2xl font-bold tabular-nums text-text-primary"
            >
              {metrics.total}
            </p>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
            <p className="text-xs text-text-secondary">Confirmed</p>
            <p
              data-testid="metric-confirmed-bookings"
              className="mt-1 text-2xl font-bold tabular-nums text-success"
            >
              {metrics.confirmed}
            </p>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
            <p className="text-xs text-text-secondary">Upcoming Active</p>
            <p
              data-testid="metric-upcoming-bookings"
              className="mt-1 text-2xl font-bold tabular-nums text-accent"
            >
              {metrics.upcoming}
            </p>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-bg-card p-4">
            <p className="text-xs text-text-secondary">Cancelled</p>
            <p
              data-testid="metric-cancelled-bookings"
              className="mt-1 text-2xl font-bold tabular-nums text-text-secondary"
            >
              {metrics.cancelled}
            </p>
          </div>
        </section>
      ) : null}

      <div
        role="tablist"
        aria-label="Filter bookings by status"
        className="inline-flex rounded-xl border border-border-subtle bg-bg-secondary p-1 gap-1"
      >
        {(
          [
            { id: "ALL", label: "All" },
            { id: "CONFIRMED", label: "Confirmed" },
            { id: "CANCELLED", label: "Cancelled" },
          ] as const
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                selected
                  ? "bg-accent text-white shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-36 w-full rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load your bookings"
          message={error}
          onRetry={() => void loadBookings()}
        />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-6 w-6" aria-hidden="true" />}
          title={bookings.length === 0 ? "No bookings yet" : "No bookings in this view"}
          description={
            bookings.length === 0
              ? "Once you reserve tickets for an upcoming event, your booking confirmation and history will appear here."
              : "Switch tabs above to view your other bookings."
          }
          action={
            bookings.length === 0 ? (
              <Link to="/events">
                <Button>Discover Events</Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onRequestCancel={(target) => {
                setCancelError(null);
                setCancelTarget(target);
              }}
            />
          ))}
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => {
          if (!cancelling) {
            setCancelTarget(null);
            setCancelError(null);
          }
        }}
        onConfirm={handleConfirmCancel}
        title="Cancel booking"
        description={
          cancelTarget
            ? `Are you sure you want to cancel your booking for "${cancelTarget.event.name}"? Cancelling returns ${cancelTarget.tickets} ${cancelTarget.tickets === 1 ? "ticket" : "tickets"} to event availability.`
            : ""
        }
        confirmLabel="Confirm Cancellation"
        cancelLabel="Keep Booking"
        destructive
        loading={cancelling}
        error={cancelError}
      />
    </div>
  );
}
