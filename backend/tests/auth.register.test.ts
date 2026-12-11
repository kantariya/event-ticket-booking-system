import bcrypt from "bcryptjs";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { getPrismaClient } from "./helpers/db.js";

describe("POST /api/auth/register", () => {
  const app = createApp();

  it("registers a new user with normalized email, hashed password, and USER role", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "  Alice Johnson  ",
        email: "  Alice.Johnson@Example.COM ",
        password: "Password@123",
      });

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      name: "Alice Johnson",
      email: "alice.johnson@example.com",
      role: "USER",
    });
    expect(response.body.user.id).toBeTypeOf("string");
    expect(response.body.user.createdAt).toBeTypeOf("string");
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.user.password).toBeUndefined();

    const prisma = getPrismaClient();
    const savedUser = await prisma.user.findUnique({
      where: { email: "alice.johnson@example.com" },
    });
    expect(savedUser).not.toBeNull();
    expect(savedUser!.role).toBe("USER");
    expect(savedUser!.passwordHash).not.toBe("Password@123");
    expect(await bcrypt.compare("Password@123", savedUser!.passwordHash)).toBe(true);
  });

  it("rejects duplicate email registration case-insensitively with 409", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Alice",
      email: "alice@example.com",
      password: "Password@123",
    });

    const duplicate = await request(app).post("/api/auth/register").send({
      name: "Alice Two",
      email: "ALICE@example.com",
      password: "Password@456",
    });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.message).toBeTypeOf("string");
  });

  it("enforces uniqueness under concurrent registration requests", async () => {
    const payload = {
      name: "Concurrent User",
      email: "race@example.com",
      password: "Password@123",
    };

    const [first, second] = await Promise.all([
      request(app).post("/api/auth/register").send(payload),
      request(app).post("/api/auth/register").send(payload),
    ]);

    const statuses = [first.status, second.status].sort();
    expect(statuses).toEqual([201, 409]);

    const prisma = getPrismaClient();
    const users = await prisma.user.findMany({ where: { email: "race@example.com" } });
    expect(users).toHaveLength(1);
  });

  it("rejects invalid registration input with 400", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "",
      email: "not-an-email",
      password: "123",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBeTypeOf("string");
  });

  it("rejects attempts to supply a role field during public registration", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Privilege Escalator",
      email: "admin-wannabe@example.com",
      password: "Password@123",
      role: "ADMIN",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBeTypeOf("string");

    const prisma = getPrismaClient();
    const saved = await prisma.user.findUnique({
      where: { email: "admin-wannabe@example.com" },
    });
    expect(saved).toBeNull();
  });
});
