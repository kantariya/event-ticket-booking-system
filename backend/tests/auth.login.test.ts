import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { getPrismaClient } from "./helpers/db.js";

describe("POST /api/auth/login", () => {
  const app = createApp();

  it("authenticates a valid user and returns a signed HS256 JWT and safe user info", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Bob User",
      email: "bob@example.com",
      password: "Password@123",
    });

    const response = await request(app).post("/api/auth/login").send({
      email: "  BOB@example.com ",
      password: "Password@123",
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTypeOf("string");
    expect(response.body.user).toMatchObject({
      name: "Bob User",
      email: "bob@example.com",
      role: "USER",
    });
    expect(response.body.user.passwordHash).toBeUndefined();

    const decoded = jwt.verify(response.body.token, process.env.JWT_SECRET!, {
      algorithms: ["HS256"],
    }) as jwt.JwtPayload;

    expect(decoded.sub).toBe(response.body.user.id);
    expect(decoded.role).toBe("USER");
    expect(decoded.exp).toBeTypeOf("number");
  });

  it("includes ADMIN role in JWT for an admin account", async () => {
    const prisma = getPrismaClient();
    const passwordHash = await bcrypt.hash("Admin@123", 10);
    const admin = await prisma.user.create({
      data: {
        name: "Admin User",
        email: "admin@example.com",
        passwordHash,
        role: "ADMIN",
      },
    });

    const response = await request(app).post("/api/auth/login").send({
      email: "admin@example.com",
      password: "Admin@123",
    });

    expect(response.status).toBe(200);
    const decoded = jwt.verify(response.body.token, process.env.JWT_SECRET!, {
      algorithms: ["HS256"],
    }) as jwt.JwtPayload;
    expect(decoded.sub).toBe(admin.id);
    expect(decoded.role).toBe("ADMIN");
  });

  it("returns identical generic 401 error for unknown email or wrong password", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Bob User",
      email: "bob@example.com",
      password: "Password@123",
    });

    const unknownEmail = await request(app).post("/api/auth/login").send({
      email: "nobody@example.com",
      password: "Password@123",
    });

    const wrongPassword = await request(app).post("/api/auth/login").send({
      email: "bob@example.com",
      password: "WrongPassword!",
    });

    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.body.message).toBe(wrongPassword.body.message);
  });

  it("rejects malformed login payload with 400", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "not-an-email",
      password: "",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBeTypeOf("string");
  });
});
