import bcrypt from "bcryptjs";
import { ConflictError, UnauthorizedError } from "../domain/errors.js";
import { toSafeUser, type SafeUser } from "../domain/models.js";
import type { IUserRepository } from "../repositories/interfaces.js";
import type { ITokenService } from "./tokenService.js";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  token: string;
  user: SafeUser;
}

const BCRYPT_SALT_ROUNDS = 10;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export class AuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly tokenService: ITokenService
  ) {}

  async register(input: RegisterInput): Promise<SafeUser> {
    const email = normalizeEmail(input.email);
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new ConflictError("Email is already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
    const created = await this.userRepository.create({
      name: input.name.trim(),
      email,
      passwordHash,
      role: "USER",
    });

    return toSafeUser(created);
  }

  async login(input: LoginInput): Promise<LoginResult> {
    const email = normalizeEmail(input.email);
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const token = this.tokenService.sign({
      userId: user.id,
      role: user.role,
    });

    return {
      token,
      user: toSafeUser(user),
    };
  }
}
