import { Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Button } from "../components/common/Button";
import { EmptyState, ErrorState, Skeleton } from "../components/common/Feedback";
import { FormField } from "../components/common/FormField";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { BookTicketsModal } from "../components/events/BookTicketsModal";
import { CORE_CATEGORY_FILTERS } from "../components/events/categoryMeta";
import { EventCard } from "../components/events/EventCard";
import { fetchUpcomingEvents, searchEvents } from "../services/eventService";
import type { EventDto, EventSearchFilters } from "../types/api";

type SortOption = "soonest" | "price-asc" | "price-desc";

interface FilterDraft {
  name: string;
  venue: string;
  category: string;
  dateFrom: string;
  dateTo: string;
  minPrice: string;
  maxPrice: string;
}

const EMPTY_FILTERS: FilterDraft = {
  name: "",
  venue: "",
  category: "",
  dateFrom: "",
  dateTo: "",
  minPrice: "",
  maxPrice: "",
};

function hasActiveFilters(filters: FilterDraft): boolean {
  return Object.values(filters).some((v) => v.trim().length > 0);
}

export function EventsPage() {
  const [events, setEvents] = useState<EventDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [draft, setDraft] = useState<FilterDraft>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<FilterDraft>(EMPTY_FILTERS);
  const [filterError, setFilterError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("soonest");
  const [selectedEvent, setSelectedEvent] = useState<EventDto | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const loadEvents = useCallback(async (filters: FilterDraft) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const data = hasActiveFilters(filters)
        ? await searchEvents(filters as EventSearchFilters, controller.signal)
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
  }, []);

  useEffect(() => {
    void loadEvents(applied);
    return () => {
      abortRef.current?.abort();
    };
  }, [applied, loadEvents]);

  // Debounce text search on hero name input.
  useEffect(() => {
    if (draft.name === applied.name) {
      return;
    }
    const timer = window.setTimeout(() => {
      setApplied((prev) => ({ ...prev, name: draft.name }));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [draft.name, applied.name]);

  const validateFilters = (candidate: FilterDraft): string | null => {
    if (candidate.dateFrom && candidate.dateTo) {
      const fromTime = Date.parse(candidate.dateFrom);
      const toTime = Date.parse(candidate.dateTo);
      if (!Number.isNaN(fromTime) && !Number.isNaN(toTime) && fromTime > toTime) {
        return "Start date cannot be later than end date.";
      }
    }

    if (candidate.minPrice !== "" || candidate.maxPrice !== "") {
      const min = candidate.minPrice !== "" ? Number(candidate.minPrice) : null;
      const max = candidate.maxPrice !== "" ? Number(candidate.maxPrice) : null;
      if ((min !== null && (Number.isNaN(min) || min < 0)) || (max !== null && (Number.isNaN(max) || max < 0))) {
        return "Prices must be non-negative numbers.";
      }
      if (min !== null && max !== null && min > max) {
        return "Minimum price cannot exceed maximum price.";
      }
    }

    return null;
  };

  const applyFilterDraft = (next: FilterDraft) => {
    const validationError = validateFilters(next);
    if (validationError) {
      setFilterError(validationError);
      return;
    }
    setFilterError(null);
    setApplied(next);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    applyFilterDraft(draft);
  };

  const handleCategorySelect = (categoryKey: string) => {
    const next = { ...draft, category: categoryKey };
    setDraft(next);
    applyFilterDraft(next);
  };

  const handleClearFilters = () => {
    setFilterError(null);
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
  };

  const dynamicCategories = useMemo(() => {
    const coreKeys = new Set(CORE_CATEGORY_FILTERS.map((c) => c.key));
    const extras: Array<{ key: string; label: string }> = [];
    for (const evt of events) {
      const lower = evt.category.trim().toLowerCase();
      if (lower && !coreKeys.has(lower) && !extras.some((x) => x.key === lower)) {
        extras.push({ key: lower, label: evt.category });
      }
    }
    return extras;
  }, [events]);

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    if (sortBy === "price-asc") {
      copy.sort((a, b) => a.ticketPrice - b.ticketPrice);
    } else if (sortBy === "price-desc") {
      copy.sort((a, b) => b.ticketPrice - a.ticketPrice);
    } else {
      copy.sort(
        (a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
      );
    }
    return copy;
  }, [events, sortBy]);

  const activeFilterEntries = useMemo(() => {
    const entries: Array<{ key: keyof FilterDraft; label: string; value: string }> = [];
    if (applied.name.trim()) entries.push({ key: "name", label: "Search", value: applied.name.trim() });
    if (applied.venue.trim()) entries.push({ key: "venue", label: "Venue", value: applied.venue.trim() });
    if (applied.category.trim()) entries.push({ key: "category", label: "Category", value: applied.category.trim() });
    if (applied.dateFrom) entries.push({ key: "dateFrom", label: "From", value: applied.dateFrom });
    if (applied.dateTo) entries.push({ key: "dateTo", label: "To", value: applied.dateTo });
    if (applied.minPrice) entries.push({ key: "minPrice", label: "Min", value: `$${applied.minPrice}` });
    if (applied.maxPrice) entries.push({ key: "maxPrice", label: "Max", value: `$${applied.maxPrice}` });
    return entries;
  }, [applied]);

  const isFiltered = activeFilterEntries.length > 0;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-border-subtle bg-gradient-to-br from-bg-card via-bg-secondary to-bg-primary p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
        />

        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-violet-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Upcoming Live Events
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-primary">
              Discover your next experience
            </h1>
            <p className="text-sm sm:text-base text-text-secondary max-w-2xl">
              Explore upcoming concerts, conferences, sports fixtures, and theatre
              performances with instant ticket booking.
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row gap-3 pt-1"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary"
                aria-hidden="true"
              />
              <Input
                aria-label="Search events by name"
                placeholder="Search events by name..."
                value={draft.name}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, name: e.target.value }))
                }
                className="h-11 pl-10 rounded-xl"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="lg" className="flex-1 sm:flex-initial">
                Search
              </Button>
              <Button
                type="button"
                variant={filtersOpen || isFiltered ? "secondary" : "ghost"}
                size="lg"
                onClick={() => setFiltersOpen((prev) => !prev)}
                aria-expanded={filtersOpen}
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filters
                {activeFilterEntries.length > 0 ? (
                  <span className="ml-1 rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {activeFilterEntries.length}
                  </span>
                ) : null}
              </Button>
            </div>
          </form>
        </div>
      </section>

      <section aria-label="Event categories and filters" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filter">
            {CORE_CATEGORY_FILTERS.map(({ key, label, icon: Icon }) => {
              const active = applied.category.toLowerCase() === key;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleCategorySelect(key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-accent text-white border-accent shadow-sm shadow-accent/20"
                      : "bg-bg-card text-text-secondary border-border-subtle hover:text-text-primary hover:border-zinc-600"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </button>
              );
            })}

            {dynamicCategories.map((cat) => {
              const active = applied.category.toLowerCase() === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategorySelect(cat.key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium border capitalize transition-colors cursor-pointer ${
                    active
                      ? "bg-accent text-white border-accent"
                      : "bg-bg-card text-text-secondary border-border-subtle hover:text-text-primary"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="events-sort" className="text-xs text-text-secondary whitespace-nowrap">
              Sort results
            </label>
            <Select
              id="events-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-44 h-9 text-xs"
            >
              <option value="soonest">Soonest first</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </Select>
          </div>
        </div>

        {filtersOpen ? (
          <form
            onSubmit={handleSearchSubmit}
            className="rounded-2xl border border-border-subtle bg-bg-card p-5 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <FormField id="filter-venue" label="Venue">
                <Input
                  id="filter-venue"
                  placeholder="e.g. Grand Arena"
                  value={draft.venue}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, venue: e.target.value }))
                  }
                />
              </FormField>

              <FormField id="filter-date-from" label="From date">
                <Input
                  id="filter-date-from"
                  type="date"
                  value={draft.dateFrom}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, dateFrom: e.target.value }))
                  }
                />
              </FormField>

              <FormField id="filter-date-to" label="To date">
                <Input
                  id="filter-date-to"
                  type="date"
                  value={draft.dateTo}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, dateTo: e.target.value }))
                  }
                />
              </FormField>

              <FormField id="filter-min-price" label="Min price ($)">
                <Input
                  id="filter-min-price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={draft.minPrice}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, minPrice: e.target.value }))
                  }
                />
              </FormField>

              <FormField id="filter-max-price" label="Max price ($)">
                <Input
                  id="filter-max-price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="500.00"
                  value={draft.maxPrice}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, maxPrice: e.target.value }))
                  }
                />
              </FormField>
            </div>

            {filterError ? (
              <p role="alert" className="text-sm text-error">
                {filterError}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-border-subtle">
              <Button type="button" variant="ghost" size="sm" onClick={handleClearFilters}>
                Clear filters
              </Button>
              <Button type="submit" size="sm">
                Apply filters
              </Button>
            </div>
          </form>
        ) : null}

        {activeFilterEntries.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-text-secondary">Active filters:</span>
            {activeFilterEntries.map((entry) => (
              <button
                key={entry.key}
                type="button"
                onClick={() => {
                  const next = { ...draft, [entry.key]: "" };
                  setDraft(next);
                  setApplied((prev) => ({ ...prev, [entry.key]: "" }));
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-elevated px-2.5 py-1 text-text-primary hover:border-zinc-500 cursor-pointer"
              >
                <span>
                  {entry.label}: {entry.value}
                </span>
                <X className="h-3 w-3 text-text-secondary" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-accent hover:text-accent-hover font-medium ml-1 cursor-pointer"
            >
              Clear all
            </button>
          </div>
        ) : null}
      </section>

      <section aria-label="Upcoming events list" className="space-y-4">
        <div className="flex items-center justify-between text-sm text-text-secondary">
          <p>
            {loading
              ? "Loading upcoming events..."
              : `Showing ${sortedEvents.length} ${sortedEvents.length === 1 ? "event" : "events"}`}
          </p>
        </div>

        {loading ? (
          <div
            data-testid="events-loading"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border-subtle bg-bg-card overflow-hidden"
              >
                <Skeleton className="h-32 w-full rounded-none" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-2/3" />
                  <div className="pt-4 flex justify-between items-center">
                    <Skeleton className="h-7 w-20" />
                    <Skeleton className="h-10 w-28" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Could not load events"
            message={error}
            onRetry={() => void loadEvents(applied)}
          />
        ) : sortedEvents.length === 0 ? (
          <EmptyState
            title={isFiltered ? "No matching events found" : "No upcoming events"}
            description={
              isFiltered
                ? "Try broadening your search terms, date range, or price filters."
                : "Check back soon for newly announced concerts, conferences, sports, and shows."
            }
            action={
              isFiltered ? (
                <Button variant="secondary" onClick={handleClearFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={(evt) => setSelectedEvent(evt)}
              />
            ))}
          </div>
        )}
      </section>

      <BookTicketsModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onBooked={() => {
          void loadEvents(applied);
        }}
      />
    </div>
  );
}
