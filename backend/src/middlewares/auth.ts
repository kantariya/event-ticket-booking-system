import type { NextFunction, Request, Response } from "express";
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

export function authenticate(_tokenService: ITokenService) {
  return (_req: Request, _res: Response, next: NextFunction): void => {
    next();
  };
}

export function requireAdmin(
  _req: Request,
  _res: Response,
  next: NextFunction
): void {
  next();
}
