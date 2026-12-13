import { Pencil, Plus, PlusCircle, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AddSeatsModal } from "../../components/admin/AddSeatsModal";
import { Button } from "../../components/common/Button";
import { ConfirmationDialog } from "../../components/common/ConfirmationDialog";
import {
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
} from "../../components/common/Feedback";
import { Input } from "../../components/common/Input";
import { Select } from "../../components/common/Select";
import { StatusBadge } from "../../components/common/StatusBadge";
import { CORE_CATEGORY_FILTERS } from "../../components/events/categoryMeta";
import { useToast } from "../../context/ToastContext";
import { ApiError } from "../../services/apiClient";
import {
  deleteEvent,
  fetchUpcomingEvents,
  searchEvents,
} from "../../services/eventService";
import type { EventDto } from "../../types/api";
import {
  formatDateTime,
  formatPrice,
  getEventAvailability,
} from "../../utils/format";

export function AdminEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [seatTarget, setSeatTarget] = useState<EventDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventDto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  const loadEvents = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const hasFilters =
        debouncedSearch.trim().length > 0 || categoryFilter.trim().length > 0;
      const data = hasFilters
        ? await searchEvents(
            { name: debouncedSearch, category: categoryFilter },
            controller.signal
          )
        : await fetchUpcomingEvents(controller.signal);

      if (!controller.signal.aborted) {
        setEvents(data);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (!controller.signal.aborted) {
        setError(
          err instanceof Error ? err.message : "Failed to load upcoming events."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [debouncedSearch, categoryFilter]);

  useEffect(() => {
    void loadEvents();
    return () => abortRef.current?.abort();
  }, [loadEvents]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) {
      return;
    }

    setDeleteError(null);
    setDeleting(true);
    try {
      await deleteEvent(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.name}".`, "success");
      setDeleteTarget(null);
      await loadEvents();
    } catch (err) {
      if (err instanceof ApiError) {
        setDeleteError(err.message);
      } else {
        setDeleteError("Failed to delete event. Please try again.");
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upcoming Events Management"
        description="Create, update, expand seat capacity, or remove upcoming events."
        actions={
          <Link to="/admin/events/new">
            <Button size="md">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Event
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary"
            aria-hidden="true"
          />
          <Input
            aria-label="Search upcoming events"
            placeholder="Search by event name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="sm:w-52"
        >
          {CORE_CATEGORY_FILTERS.map((cat) => (
            <option key={cat.label} value={cat.key}>
              {cat.label}
            </option>
          ))}
        </Select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <Skeleton key={idx} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load events"
          message={error}
          onRetry={() => void loadEvents()}
        />
      ) : events.length === 0 ? (
        <EmptyState
          title="No upcoming events found"
          description={
            searchTerm || categoryFilter
              ? "Try clearing your search or category filter."
              : "Create a new upcoming event to publish it to attendees."
          }
          action={
            searchTerm || categoryFilter ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchTerm("");
                  setCategoryFilter("");
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Link to="/admin/events/new">
                <Button>Create Event</Button>
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-border-subtle bg-bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle bg-bg-secondary text-xs uppercase tracking-wider text-text-secondary">
                <tr>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">Event</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Venue</th>
                  <th className="px-4 py-3.5">Date &amp; Time</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Seats</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {events.map((event) => {
                  const availability = getEventAvailability(
                    event.seatsAvailable,
                    event.dateTime
                  );
                  return (
                    <tr
                      key={event.id}
                      className="hover:bg-bg-elevated/40 transition-colors"
                    >
                      <td className="px-4 py-3.5 font-mono text-xs text-text-secondary whitespace-nowrap">
                        {event.eventCode}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-text-primary">
                        {event.name}
                      </td>
                      <td className="px-4 py-3.5 capitalize text-text-secondary">
                        {event.category}
                      </td>
                      <td className="px-4 py-3.5 text-text-secondary">
                        {event.venue}
                      </td>
                      <td className="px-4 py-3.5 text-text-secondary whitespace-nowrap">
                        {formatDateTime(event.dateTime)}
                      </td>
                      <td className="px-4 py-3.5 font-medium tabular-nums text-text-primary whitespace-nowrap">
                        {formatPrice(event.ticketPrice)}
                      </td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums text-text-primary">
                        {event.seatsAvailable}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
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
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/events/${event.id}/edit`}
                            state={{ event }}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Edit ${event.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Button>
                          </Link>

                          <Button
                            variant="secondary"
                            size="sm"
                            aria-label={`Add seats to ${event.name}`}
                            onClick={() => setSeatTarget(event)}
                          >
                            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Add Seats
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${event.name}`}
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(event);
                            }}
                            className="text-error hover:text-error hover:bg-error/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {events.map((event) => {
              const availability = getEventAvailability(
                event.seatsAvailable,
                event.dateTime
              );
              return (
                <article
                  key={event.id}
                  className="rounded-2xl border border-border-subtle bg-bg-card p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-mono text-text-secondary">
                        {event.eventCode} • <span className="capitalize">{event.category}</span>
                      </p>
                      <h3 className="font-semibold text-text-primary mt-0.5">
                        {event.name}
                      </h3>
                    </div>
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

                  <div className="text-xs text-text-secondary space-y-1">
                    <p>{event.venue}</p>
                    <p>{formatDateTime(event.dateTime)}</p>
                    <p className="text-sm font-medium text-text-primary pt-1">
                      {formatPrice(event.ticketPrice)} • {event.seatsAvailable} seats left
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-border-subtle">
                    <Link
                      to={`/admin/events/${event.id}/edit`}
                      state={{ event }}
                    >
                      <Button variant="secondary" size="sm">
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Button>
                    </Link>

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSeatTarget(event)}
                    >
                      <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Add Seats
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDeleteError(null);
                        setDeleteTarget(event);
                      }}
                      className="text-error hover:text-error hover:bg-error/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <AddSeatsModal
        event={seatTarget}
        onClose={() => setSeatTarget(null)}
        onUpdated={() => void loadEvents()}
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        title="Delete event"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? This action is permanent and cannot be undone.`
            : ""
        }
        confirmLabel="Delete Event"
        cancelLabel="Cancel"
        destructive
        loading={deleting}
        error={deleteError}
      />
    </div>
  );
}
