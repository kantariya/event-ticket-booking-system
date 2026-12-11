import cors from "cors";
import express from "express";
import type jwt from "jsonwebtoken";
import { getEnv } from "./config/env.js";
import { getPrismaClient } from "./config/prisma.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { PrismaUserRepository } from "./repositories/prismaUserRepository.js";
import { createAuthRouter } from "./routes/authRoutes.js";
import { AuthService } from "./services/authService.js";
import { JwtTokenService } from "./services/tokenService.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const env = getEnv();
  const prisma = getPrismaClient();
  const userRepository = new PrismaUserRepository(prisma);
  const tokenService = new JwtTokenService(
    env.jwtSecret,
    env.jwtExpiresIn as jwt.SignOptions["expiresIn"]
  );
  const authService = new AuthService(userRepository, tokenService);

  app.use("/api/auth", createAuthRouter(authService));

  app.use(errorHandler);

  return app;
}
