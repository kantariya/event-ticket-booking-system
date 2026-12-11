import cors from "cors";
import express from "express";
import { getPrismaClient } from "./config/prisma.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { PrismaUserRepository } from "./repositories/prismaUserRepository.js";
import { createAuthRouter } from "./routes/authRoutes.js";
import { AuthService } from "./services/authService.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const prisma = getPrismaClient();
  const userRepository = new PrismaUserRepository(prisma);
  const authService = new AuthService(userRepository);

  app.use("/api/auth", createAuthRouter(authService));

  app.use(errorHandler);

  return app;
}
