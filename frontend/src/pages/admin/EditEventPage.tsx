import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { EventForm } from "../../components/admin/EventForm";
import { Button } from "../../components/common/Button";
import {
  ErrorState,
  LoadingSpinner,
  PageHeader,
} from "../../components/common/Feedback";
import { useToast } from "../../context/ToastContext";
import { fetchUpcomingEvents, updateEvent } from "../../services/eventService";
import type { CreateEventRequest, EventDto } from "../../types/api";

interface EditLocationState {
  event?: EventDto;
}

export function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const stateEvent = (location.state as EditLocationState | null)?.event;
  const matchedInitial =
    stateEvent && stateEvent.id === id ? stateEvent : null;

  const [event, setEvent] = useState<EventDto | null>(matchedInitial);
  const [loading, setLoading] = useState(!matchedInitial);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const loadEvent = useCallback(async () => {
    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setNotFound(false);

    try {
      const events = await fetchUpcomingEvents(controller.signal);
      if (controller.signal.aborted) {
        return;
      }
      const found = events.find((item) => item.id === id) ?? null;
      if (!found) {
        setNotFound(true);
      } else {
        setEvent(found);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (!controller.signal.aborted) {
        setError(
          err instanceof Error ? err.message : "Failed to load event details."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    if (!matchedInitial) {
      void loadEvent();
    }
    return () => abortRef.current?.abort();
  }, [matchedInitial, loadEvent]);

  const handleUpdate = async (payload: CreateEventRequest) => {
    if (!id) {
      return;
    }
    const updated = await updateEvent(id, payload);
    showToast(`Updated "${updated.name}".`, "success");
    navigate("/admin/events", { replace: true });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Edit Event"
        description="Update event schedule, venue, pricing, or available seat capacity."
        actions={
          <Link to="/admin/events">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Events
            </Button>
          </Link>
        }
      />

      {loading ? (
        <LoadingSpinner label="Loading event details..." />
      ) : error ? (
        <ErrorState
          title="Could not load event"
          message={error}
          onRetry={() => void loadEvent()}
        />
      ) : notFound || !event ? (
        <ErrorState
          title="Event not found"
          message="This event could not be found among upcoming events. It may have been deleted or already started."
        />
      ) : (
        <EventForm
          initialEvent={event}
          submitLabel="Save Changes"
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}
