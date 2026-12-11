import { Router } from "express";
import { z } from "zod";
import { isValidCurrencyPrecision } from "../domain/currency.js";
import { authenticate, requireAdmin } from "../middlewares/auth.js";
import { getValidated, validate } from "../middlewares/validate.js";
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

type CreateEventBody = z.infer<typeof createEventBodySchema>;

export function createEventRouter(
  eventService: EventService,
  tokenService: ITokenService
): Router {
  const router = Router();

  router.use(authenticate(tokenService));

  router.get("/", async (_req, res) => {
    const events = await eventService.listUpcomingEvents();
    res.status(200).json(events);
  });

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

  return router;
}
