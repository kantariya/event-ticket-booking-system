import bcrypt from "bcryptjs";
import { ConflictError } from "../domain/errors.js";
import { toSafeUser, type SafeUser } from "../domain/models.js";
import type { IUserRepository } from "../repositories/interfaces.js";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

const BCRYPT_SALT_ROUNDS = 10;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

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
}
