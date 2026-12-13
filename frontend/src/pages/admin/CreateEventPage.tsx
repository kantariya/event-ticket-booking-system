import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { EventForm } from "../../components/admin/EventForm";
import { Button } from "../../components/common/Button";
import { PageHeader } from "../../components/common/Feedback";
import { useToast } from "../../context/ToastContext";
import { createEvent } from "../../services/eventService";
import type { CreateEventRequest } from "../../types/api";

export function CreateEventPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleCreate = async (payload: CreateEventRequest) => {
    const created = await createEvent(payload);
    showToast(`Created event "${created.name}".`, "success");
    navigate("/admin/events", { replace: true });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Create Event"
        description="Publish a new upcoming event with pricing and seat inventory."
        actions={
          <Link to="/admin/events">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Events
            </Button>
          </Link>
        }
      />

      <EventForm submitLabel="Create Event" onSubmit={handleCreate} />
    </div>
  );
}
