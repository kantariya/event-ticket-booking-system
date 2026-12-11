import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middlewares/auth.js";
import { getValidated, validate } from "../middlewares/validate.js";
import type { BookingService } from "../services/bookingService.js";
import type { ITokenService } from "../services/tokenService.js";

const bookingIdParamsSchema = z.object({
  id: z.string().uuid("Invalid booking ID"),
});

type BookingIdParams = z.infer<typeof bookingIdParamsSchema>;

export function createBookingRouter(
  bookingService: BookingService,
  tokenService: ITokenService
): Router {
  const router = Router();

  router.use(authenticate(tokenService));

  router.get("/me", async (req, res) => {
    const bookings = await bookingService.getUserBookings(req.user!.id);
    res.status(200).json(bookings);
  });

  router.post(
    "/:id/cancel",
    validate({ params: bookingIdParamsSchema }),
    async (req, res) => {
      const { params } = getValidated<unknown, BookingIdParams>(res);
      const booking = await bookingService.cancelBooking(req.user!.id, params.id);
      res.status(200).json(booking);
    }
  );

  return router;
}
