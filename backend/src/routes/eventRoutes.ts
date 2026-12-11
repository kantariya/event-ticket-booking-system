import { Router } from "express";
import { z } from "zod";
import { isValidCurrencyPrecision } from "../domain/currency.js";
import { authenticate, requireAdmin } from "../middlewares/auth.js";
import { getValidated, validate } from "../middlewares/validate.js";
import type { BookingService } from "../services/bookingService.js";
import type { EventService } from "../services/eventService.js";
import type { ITokenService } from "../services/tokenService.js";

const priceSchema = z
  .number()
  .finite()
  .min(0, "Ticket price cannot be negative")
  .refine(isValidCurrencyPrecision, {
    message: "Ticket price must have at most 2 decimal places",
  });

const dateTimeSchema = z
  .string()
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Valid ISO dateTime is required",
  })
  .transform((val) => new Date(val));

const createEventBodySchema = z
  .object({
    eventCode: z.string().trim().min(1, "Event code is required").max(50),
    name: z.string().trim().min(1, "Event name is required").max(150),
    venue: z.string().trim().min(1, "Venue is required").max(150),
    category: z.string().trim().min(1, "Category is required").max(50),
    dateTime: dateTimeSchema,
    ticketPrice: priceSchema,
    seatsAvailable: z
      .number()
      .int("Seats available must be a whole number")
      .min(0, "Seats available cannot be negative"),
  })
  .strict();

const optionalQueryString = z.string().trim().min(1).optional();

function parseQueryDate(endOfDay: boolean) {
  return z
    .string()
    .trim()
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Invalid date filter",
    })
    .transform((val) => {
      if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
        return new Date(`${val}T23:59:59.999Z`);
      }
      return new Date(val);
    })
    .optional();
}

const optionalQueryPrice = z
  .string()
  .trim()
  .refine((val) => val !== "" && !Number.isNaN(Number(val)), {
    message: "Price filter must be a valid number",
  })
  .transform((val) => Number(val))
  .refine(isValidCurrencyPrecision, {
    message: "Price filter must be a non-negative number with at most 2 decimal places",
  })
  .optional();

const searchEventsQuerySchema = z
  .object({
    name: optionalQueryString,
    venue: optionalQueryString,
    category: optionalQueryString,
    dateFrom: parseQueryDate(false),
    dateTo: parseQueryDate(true),
    minPrice: optionalQueryPrice,
    maxPrice: optionalQueryPrice,
  })
  .strict();

const eventIdParamsSchema = z.object({
  id: z.string().uuid("Invalid event ID"),
});

const updateEventBodySchema = createEventBodySchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const bookTicketsBodySchema = z
  .object({
    tickets: z
      .number()
      .int("Tickets must be a whole number")
      .min(1, "Tickets must be at least 1"),
  })
  .strict();

const addSeatsBodySchema = z
  .object({
    seats: z
      .number()
      .int("Seats must be a whole number")
      .min(1, "Seats must be at least 1"),
  })
  .strict();

type CreateEventBody = z.infer<typeof createEventBodySchema>;
type UpdateEventBody = z.infer<typeof updateEventBodySchema>;
type BookTicketsBody = z.infer<typeof bookTicketsBodySchema>;
type AddSeatsBody = z.infer<typeof addSeatsBodySchema>;
type EventIdParams = z.infer<typeof eventIdParamsSchema>;
type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;

export function createEventRouter(
  eventService: EventService,
  bookingService: BookingService,
  tokenService: ITokenService
): Router {
  const router = Router();

  router.use(authenticate(tokenService));

  router.get("/", async (_req, res) => {
    const events = await eventService.listUpcomingEvents();
    res.status(200).json(events);
  });

  router.get(
    "/search",
    validate({ query: searchEventsQuerySchema }),
    async (_req, res) => {
      const { query } = getValidated<unknown, unknown, SearchEventsQuery>(res);
      const events = await eventService.searchEvents(query);
      res.status(200).json(events);
    }
  );

  router.post(
    "/",
    requireAdmin,
    validate({ body: createEventBodySchema }),
    async (_req, res) => {
      const { body } = getValidated<CreateEventBody>(res);
      const event = await eventService.createEvent(body);
      res.status(201).json(event);
    }
  );

  router.put(
    "/:id",
    requireAdmin,
    validate({ params: eventIdParamsSchema, body: updateEventBodySchema }),
    async (_req, res) => {
      const { params, body } = getValidated<UpdateEventBody, EventIdParams>(res);
      const event = await eventService.updateEvent(params.id, body);
      res.status(200).json(event);
    }
  );

  router.delete(
    "/:id",
    requireAdmin,
    validate({ params: eventIdParamsSchema }),
    async (_req, res) => {
      const { params } = getValidated<unknown, EventIdParams>(res);
      await eventService.deleteEvent(params.id);
      res.status(204).send();
    }
  );

  router.post(
    "/:id/book",
    validate({ params: eventIdParamsSchema, body: bookTicketsBodySchema }),
    async (req, res) => {
      const { params, body } = getValidated<BookTicketsBody, EventIdParams>(res);
      const booking = await bookingService.bookTickets(
        req.user!.id,
        params.id,
        body.tickets
      );
      res.status(201).json(booking);
    }
  );

  router.post(
    "/:id/add-seats",
    requireAdmin,
    validate({ params: eventIdParamsSchema, body: addSeatsBodySchema }),
    async (_req, res) => {
      const { params, body } = getValidated<AddSeatsBody, EventIdParams>(res);
      const event = await eventService.addSeats(params.id, body.seats);
      res.status(200).json(event);
    }
  );

  return router;
}
