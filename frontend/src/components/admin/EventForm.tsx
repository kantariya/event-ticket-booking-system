import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { CreateEventRequest, EventDto } from "../../types/api";
import {
  localDateTimeInputToIso,
  toLocalDateTimeInputValue,
} from "../../utils/format";
import { Button } from "../common/Button";
import { FormField } from "../common/FormField";
import { Input } from "../common/Input";
import { Select } from "../common/Select";

const STANDARD_CATEGORIES = ["concert", "conference", "sports", "theatre"];

interface FormErrors {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string;
  ticketPrice?: string;
  seatsAvailable?: string;
}

export interface EventFormProps {
  initialEvent?: EventDto;
  submitLabel: string;
  cancelTo?: string;
  onSubmit: (payload: CreateEventRequest) => Promise<void>;
}

export function EventForm({
  initialEvent,
  submitLabel,
  cancelTo = "/admin/events",
  onSubmit,
}: EventFormProps) {
  const [eventCode, setEventCode] = useState(initialEvent?.eventCode ?? "");
  const [name, setName] = useState(initialEvent?.name ?? "");
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [category, setCategory] = useState(
    initialEvent?.category ?? "concert"
  );
  const [dateTime, setDateTime] = useState(
    initialEvent ? toLocalDateTimeInputValue(initialEvent.dateTime) : ""
  );
  const [ticketPrice, setTicketPrice] = useState(
    initialEvent !== undefined ? String(initialEvent.ticketPrice) : ""
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    initialEvent !== undefined ? String(initialEvent.seatsAvailable) : ""
  );

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const categoryOptions = STANDARD_CATEGORIES.includes(category.toLowerCase())
    ? STANDARD_CATEGORIES
    : [category, ...STANDARD_CATEGORIES];

  const validate = (): CreateEventRequest | null => {
    const nextErrors: FormErrors = {};

    if (!eventCode.trim()) {
      nextErrors.eventCode = "Event code is required";
    }
    if (!name.trim()) {
      nextErrors.name = "Event name is required";
    }
    if (!venue.trim()) {
      nextErrors.venue = "Venue is required";
    }
    if (!category.trim()) {
      nextErrors.category = "Category is required";
    }

    const isoDate = dateTime ? localDateTimeInputToIso(dateTime) : "";
    if (!isoDate) {
      nextErrors.dateTime = "Valid date and time is required";
    }

    const parsedPrice = Number(ticketPrice);
    const scaledPrice = parsedPrice * 100;
    const validPrice =
      ticketPrice.trim() !== "" &&
      Number.isFinite(parsedPrice) &&
      parsedPrice >= 0 &&
      Math.abs(scaledPrice - Math.round(scaledPrice)) < 1e-8;
    if (!validPrice) {
      nextErrors.ticketPrice =
        "Ticket price must be a non-negative number with at most 2 decimal places";
    }

    const parsedSeats = Number(seatsAvailable);
    const validSeats =
      seatsAvailable.trim() !== "" &&
      Number.isInteger(parsedSeats) &&
      parsedSeats >= 0;
    if (!validSeats) {
      nextErrors.seatsAvailable =
        "Available seats must be a non-negative whole number";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return null;
    }

    return {
      eventCode: eventCode.trim(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim(),
      dateTime: isoDate,
      ticketPrice: parsedPrice,
      seatsAvailable: parsedSeats,
    };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) {
      return;
    }

    setSubmitError(null);
    const payload = validate();
    if (!payload) {
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to save event."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-border-subtle bg-bg-card p-6 sm:p-8 space-y-6"
    >
      {submitError ? (
        <div
          role="alert"
          className="rounded-xl border border-error/40 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {submitError}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <FormField
          id="event-code"
          label="Event code"
          hint="Unique identifier (e.g. CONF-2026-01)"
          error={errors.eventCode}
          required
        >
          <Input
            id="event-code"
            placeholder="EVT-2026-01"
            value={eventCode}
            hasError={Boolean(errors.eventCode)}
            onChange={(e) => {
              setEventCode(e.target.value);
              if (errors.eventCode) setErrors((p) => ({ ...p, eventCode: undefined }));
            }}
          />
        </FormField>

        <FormField
          id="event-category"
          label="Category"
          error={errors.category}
          required
        >
          <Select
            id="event-category"
            value={category}
            hasError={Boolean(errors.category)}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat} className="capitalize">
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </Select>
        </FormField>

        <div className="sm:col-span-2">
          <FormField
            id="event-name"
            label="Event name"
            error={errors.name}
            required
          >
            <Input
              id="event-name"
              placeholder="Symphony Under the Stars"
              value={name}
              hasError={Boolean(errors.name)}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
            />
          </FormField>
        </div>

        <FormField
          id="event-venue"
          label="Venue"
          error={errors.venue}
          required
        >
          <Input
            id="event-venue"
            placeholder="Grand Amphitheatre"
            value={venue}
            hasError={Boolean(errors.venue)}
            onChange={(e) => {
              setVenue(e.target.value);
              if (errors.venue) setErrors((p) => ({ ...p, venue: undefined }));
            }}
          />
        </FormField>

        <FormField
          id="event-datetime"
          label="Date & time"
          error={errors.dateTime}
          required
        >
          <Input
            id="event-datetime"
            type="datetime-local"
            value={dateTime}
            hasError={Boolean(errors.dateTime)}
            onChange={(e) => {
              setDateTime(e.target.value);
              if (errors.dateTime) setErrors((p) => ({ ...p, dateTime: undefined }));
            }}
          />
        </FormField>

        <FormField
          id="event-price"
          label="Ticket price ($)"
          error={errors.ticketPrice}
          required
        >
          <Input
            id="event-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="49.99"
            value={ticketPrice}
            hasError={Boolean(errors.ticketPrice)}
            onChange={(e) => {
              setTicketPrice(e.target.value);
              if (errors.ticketPrice)
                setErrors((p) => ({ ...p, ticketPrice: undefined }));
            }}
          />
        </FormField>

        <FormField
          id="event-seats"
          label="Available seats"
          error={errors.seatsAvailable}
          required
        >
          <Input
            id="event-seats"
            type="number"
            min="0"
            step="1"
            placeholder="100"
            value={seatsAvailable}
            hasError={Boolean(errors.seatsAvailable)}
            onChange={(e) => {
              setSeatsAvailable(e.target.value);
              if (errors.seatsAvailable)
                setErrors((p) => ({ ...p, seatsAvailable: undefined }));
            }}
          />
        </FormField>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-border-subtle">
        <Link to={cancelTo}>
          <Button variant="secondary" className="w-full sm:w-auto" disabled={submitting}>
            Cancel
          </Button>
        </Link>
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
