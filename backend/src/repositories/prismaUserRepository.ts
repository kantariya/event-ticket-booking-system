import { Prisma, type PrismaClient } from "@prisma/client";
import { ConflictError } from "../domain/errors.js";
import type { UserRecord } from "../domain/models.js";
import type { CreateUserInput, IUserRepository } from "./interfaces.js";

export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async create(input: CreateUserInput): Promise<UserRecord> {
    try {
      return await this.prisma.user.create({
        data: input,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError("Email is already registered");
      }
      throw error;
    }
  }
}
