import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { UserRole } from "../../src/domain/models.js";
import { getPrismaClient } from "./db.js";

export async function createTestUser(options?: {
  name?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}) {
  const prisma = getPrismaClient();
  const role = options?.role ?? "USER";
  const email =
    options?.email ??
    `${role.toLowerCase()}-${Math.random().toString(36).slice(2, 10)}@example.com`;
  const passwordHash = await bcrypt.hash(options?.password ?? "Password@123", 10);

  const user = await prisma.user.create({
    data: {
      name: options?.name ?? (role === "ADMIN" ? "Test Admin" : "Test User"),
      email,
      passwordHash,
      role,
    },
  });

  const token = jwt.sign({ role: user.role }, process.env.JWT_SECRET!, {
    algorithm: "HS256",
    subject: user.id,
    expiresIn: "1h",
  });

  return { user, token };
}

export function futureDateIso(hoursFromNow: number): string {
  return new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString();
}

export function pastDateIso(hoursAgo: number): string {
  return new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString();
}
