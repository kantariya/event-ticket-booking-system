import { PlusCircle } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useToast } from "../../context/ToastContext";
import { ApiError } from "../../services/apiClient";
import { addEventSeats } from "../../services/eventService";
import type { EventDto } from "../../types/api";
import { Button } from "../common/Button";
import { FormField } from "../common/FormField";
import { Input } from "../common/Input";
import { Modal } from "../common/Modal";

export interface AddSeatsModalProps {
  event: EventDto | null;
  onClose: () => void;
  onUpdated: () => void;
}

export function AddSeatsModal({
  event,
  onClose,
  onUpdated,
}: AddSeatsModalProps) {
  const { showToast } = useToast();
  const [seatsInput, setSeatsInput] = useState("10");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSeatsInput("10");
    setFieldError(null);
    setSubmitError(null);
    setSubmitting(false);
  }, [event?.id]);

  if (!event) {
    return null;
  }

  const parsedSeats = Number(seatsInput);
  const isValidPositiveInt =
    seatsInput.trim() !== "" &&
    Number.isInteger(parsedSeats) &&
    parsedSeats >= 1;
  const projectedSeats = isValidPositiveInt
    ? event.seatsAvailable + parsedSeats
    : event.seatsAvailable;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) {
      return;
    }

    setSubmitError(null);
    if (!isValidPositiveInt) {
      setFieldError("Please enter a positive whole number of seats.");
      return;
    }
    setFieldError(null);

    setSubmitting(true);
    try {
      const updated = await addEventSeats(event.id, { seats: parsedSeats });
      showToast(
        `Added ${parsedSeats} seats to ${updated.name}. Total available: ${updated.seatsAvailable}.`,
        "success"
      );
      onUpdated();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError("Unable to add seats right now. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(event)}
      onClose={onClose}
      title="Add seats"
      description={`Increase available seat capacity for "${event.name}".`}
      disableClose={submitting}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-border-subtle bg-bg-secondary p-4 text-sm">
          <div>
            <p className="text-xs text-text-secondary">Current available</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-text-primary">
              {event.seatsAvailable}
            </p>
          </div>
          <div>
            <p className="text-xs text-text-secondary">Projected available</p>
            <p
              data-testid="projected-seats"
              className="mt-1 text-lg font-semibold tabular-nums text-accent"
            >
              {projectedSeats}
            </p>
          </div>
        </div>

        <FormField
          id="add-seats-input"
          label="Additional seats"
          error={fieldError ?? undefined}
          required
        >
          <Input
            id="add-seats-input"
            type="number"
            min="1"
            step="1"
            value={seatsInput}
            hasError={Boolean(fieldError)}
            onChange={(e) => {
              setSeatsInput(e.target.value);
              if (fieldError) {
                setFieldError(null);
              }
            }}
          />
        </FormField>

        {submitError ? (
          <div
            role="alert"
            className="rounded-xl border border-error/40 bg-error/10 px-3.5 py-2.5 text-sm text-error"
          >
            {submitError}
          </div>
        ) : null}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Confirm Add Seats
          </Button>
        </div>
      </form>
    </Modal>
  );
}
