import jwt from "jsonwebtoken";
import { UnauthorizedError } from "../domain/errors.js";
import type { UserRole } from "../domain/models.js";

export interface AuthTokenPayload {
  userId: string;
  role: UserRole;
}

export interface ITokenService {
  sign(payload: AuthTokenPayload): string;
  verify(token: string): AuthTokenPayload;
}

export class JwtTokenService implements ITokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: jwt.SignOptions["expiresIn"]
  ) {}

  sign(payload: AuthTokenPayload): string {
    return jwt.sign({ role: payload.role }, this.secret, {
      algorithm: "HS256",
      subject: payload.userId,
      expiresIn: this.expiresIn,
    });
  }

  verify(token: string): AuthTokenPayload {
    try {
      const decoded = jwt.verify(token, this.secret, {
        algorithms: ["HS256"],
      });

      if (
        typeof decoded !== "object" ||
        decoded === null ||
        typeof decoded.sub !== "string" ||
        decoded.sub.length === 0 ||
        (decoded.role !== "USER" && decoded.role !== "ADMIN")
      ) {
        throw new UnauthorizedError("Invalid authentication token");
      }

      return {
        userId: decoded.sub,
        role: decoded.role,
      };
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error;
      }
      throw new UnauthorizedError("Invalid or expired authentication token");
    }
  }
}
