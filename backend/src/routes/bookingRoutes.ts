import { Router } from "express";
import { authenticate } from "../middlewares/auth.js";
import type { BookingService } from "../services/bookingService.js";
import type { ITokenService } from "../services/tokenService.js";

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

  return router;
}
