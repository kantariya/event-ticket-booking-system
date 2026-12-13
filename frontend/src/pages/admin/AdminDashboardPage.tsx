import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Compass,
  Layers,
  Plus,
  Settings2,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AddSeatsModal } from "../../components/admin/AddSeatsModal";
import { Button } from "../../components/common/Button";
import {
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
} from "../../components/common/Feedback";
import { PriceDisplay } from "../../components/common/PriceDisplay";
import { StatusBadge } from "../../components/common/StatusBadge";
import { fetchUpcomingEvents } from "../../services/eventService";
import type { EventDto } from "../../types/api";
import { formatDateTime, getEventAvailability } from "../../utils/format";

export function AdminDashboardPage() {
  const [events, setEvents] = useState<EventDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seatTarget, setSeatTarget] = useState<EventDto | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadEvents = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const data = await fetchUpcomingEvents(controller.signal);
      if (!controller.signal.aborted) {
        setEvents(data);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (!controller.signal.aborted) {
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard data."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadEvents();
    return () => abortRef.current?.abort();
  }, [loadEvents]);

  const metrics = useMemo(() => {
    const upcomingCount = events.length;
    const totalSeats = events.reduce((acc, e) => acc + e.seatsAvailable, 0);
    const soldOutCount = events.filter((e) => e.seatsAvailable === 0).length;
    const categoriesCount = new Set(
      events.map((e) => e.category.trim().toLowerCase())
    ).size;
    return { upcomingCount, totalSeats, soldOutCount, categoriesCount };
  }, [events]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Dashboard"
        description="Overview of upcoming event inventory, seat availability, and quick management actions."
        actions={
          <div className="flex flex-wrap gap-2.5">
            <Link to="/admin/events">
              <Button variant="secondary" size="sm">
                <Settings2 className="h-4 w-4" aria-hidden="true" />
                Manage Events
              </Button>
            </Link>
            <Link to="/admin/events/new">
              <Button size="sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Event
              </Button>
            </Link>
          </div>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load admin metrics"
          message={error}
          onRetry={() => void loadEvents()}
        />
      ) : (
        <>
          <section
            aria-label="Upcoming event inventory summary"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-xs font-medium">Upcoming Events</span>
                <CalendarDays className="h-4 w-4 text-accent" aria-hidden="true" />
              </div>
              <p
                data-testid="admin-metric-upcoming"
                className="mt-2 text-3xl font-bold tabular-nums text-text-primary"
              >
                {metrics.upcomingCount}
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-xs font-medium">Available Seats</span>
                <Users className="h-4 w-4 text-success" aria-hidden="true" />
              </div>
              <p
                data-testid="admin-metric-seats"
                className="mt-2 text-3xl font-bold tabular-nums text-text-primary"
              >
                {metrics.totalSeats}
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-xs font-medium">Sold-Out Upcoming</span>
                <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
              </div>
              <p
                data-testid="admin-metric-soldout"
                className="mt-2 text-3xl font-bold tabular-nums text-text-primary"
              >
                {metrics.soldOutCount}
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-bg-card p-5">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-xs font-medium">Active Categories</span>
                <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
              </div>
              <p
                data-testid="admin-metric-categories"
                className="mt-2 text-3xl font-bold tabular-nums text-text-primary"
              >
                {metrics.categoriesCount}
              </p>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/admin/events"
              className="group rounded-2xl border border-border-subtle bg-bg-card p-5 hover:border-accent/60 transition-colors"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-text-primary">Manage Events</h2>
                <ArrowRight className="h-4 w-4 text-text-secondary group-hover:text-accent transition-colors" aria-hidden="true" />
              </div>
              <p className="mt-1.5 text-sm text-text-secondary">
                Edit upcoming event details, add seat capacity, or remove unused events.
              </p>
            </Link>

            <Link
              to="/admin/events/new"
              className="group rounded-2xl border border-border-subtle bg-bg-card p-5 hover:border-accent/60 transition-colors"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-text-primary">Create New Event</h2>
                <ArrowRight className="h-4 w-4 text-text-secondary group-hover:text-accent transition-colors" aria-hidden="true" />
              </div>
              <p className="mt-1.5 text-sm text-text-secondary">
                Publish a new upcoming concert, conference, sports match, or show.
              </p>
            </Link>

            <Link
              to="/events"
              className="group rounded-2xl border border-border-subtle bg-bg-card p-5 hover:border-accent/60 transition-colors"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-text-primary flex items-center gap-2">
                  <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
                  Event Discovery
                </h2>
                <ArrowRight className="h-4 w-4 text-text-secondary group-hover:text-accent transition-colors" aria-hidden="true" />
              </div>
              <p className="mt-1.5 text-sm text-text-secondary">
                Preview the public attendee experience and book tickets.
              </p>
            </Link>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-text-primary">
                Upcoming Seat Inventory
              </h2>
              <Link
                to="/admin/events"
                className="text-sm font-medium text-accent hover:text-accent-hover"
              >
                View all
              </Link>
            </div>

            {events.length === 0 ? (
              <EmptyState
                title="No upcoming events"
                description="Create your first upcoming event to start managing seats and bookings."
                action={
                  <Link to="/admin/events/new">
                    <Button>Create Event</Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {events.slice(0, 5).map((event) => {
                  const availability = getEventAvailability(
                    event.seatsAvailable,
                    event.dateTime
                  );
                  return (
                    <div
                      key={event.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-bg-card p-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono text-text-secondary">
                            {event.eventCode}
                          </span>
                          <StatusBadge
                            tone={
                              availability.kind === "AVAILABLE"
                                ? "success"
                                : availability.kind === "SELLING_FAST"
                                  ? "warning"
                                  : "error"
                            }
                            label={availability.label}
                            icon={
                              availability.kind === "AVAILABLE"
                                ? "available"
                                : availability.kind === "SELLING_FAST"
                                  ? "fast"
                                  : "soldout"
                            }
                          />
                        </div>
                        <p className="font-semibold text-text-primary truncate">
                          {event.name}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {event.venue} • {formatDateTime(event.dateTime)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <div className="text-left sm:text-right">
                          <PriceDisplay
                            amount={event.ticketPrice}
                            className="text-sm text-text-primary block"
                          />
                          <span className="text-xs text-text-secondary">
                            {event.seatsAvailable} seats left
                          </span>
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSeatTarget(event)}
                        >
                          Add Seats
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      <AddSeatsModal
        event={seatTarget}
        onClose={() => setSeatTarget(null)}
        onUpdated={() => void loadEvents()}
      />
    </div>
  );
}
