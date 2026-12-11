import type { NextFunction, Request, Response } from "express";
import { ForbiddenError, UnauthorizedError } from "../domain/errors.js";
import type { UserRole } from "../domain/models.js";
import type { ITokenService } from "../services/tokenService.js";

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export function authenticate(tokenService: ITokenService) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedError("Authentication token is required");
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      throw new UnauthorizedError("Authentication token is required");
    }

    const payload = tokenService.verify(token);
    req.user = {
      id: payload.userId,
      role: payload.role,
    };

    next();
  };
}

export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    throw new UnauthorizedError("Authentication required");
  }

  if (req.user.role !== "ADMIN") {
    throw new ForbiddenError("Admin access required");
  }

  next();
}
