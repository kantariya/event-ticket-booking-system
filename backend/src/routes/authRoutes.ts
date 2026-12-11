import { Router } from "express";
import { z } from "zod";
import { getValidated, validate } from "../middlewares/validate.js";
import type { AuthService } from "../services/authService.js";

const registerBodySchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: z.string().trim().email("Valid email is required").max(255),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(128),
  })
  .strict();

type RegisterBody = z.infer<typeof registerBodySchema>;

export function createAuthRouter(authService: AuthService): Router {
  const router = Router();

  router.post(
    "/register",
    validate({ body: registerBodySchema }),
    async (_req, res) => {
      const { body } = getValidated<RegisterBody>(res);
      const user = await authService.register(body);
      res.status(201).json({ user });
    }
  );

  return router;
}
