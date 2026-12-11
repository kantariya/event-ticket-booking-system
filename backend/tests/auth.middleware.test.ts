import express from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { authenticate, requireAdmin } from "../src/middlewares/auth.js";
import { errorHandler } from "../src/middlewares/errorHandler.js";
import { JwtTokenService } from "../src/services/tokenService.js";

describe("Authentication and RBAC middleware", () => {
  const secret = process.env.JWT_SECRET!;
  const tokenService = new JwtTokenService(secret, "1h");

  function buildTestApp() {
    const app = express();
    app.get("/protected", authenticate(tokenService), (req, res) => {
      res.json({ user: req.user });
    });
    app.get("/admin", authenticate(tokenService), requireAdmin, (req, res) => {
      res.json({ user: req.user });
    });
    app.use(errorHandler);
    return app;
  }

  it("rejects missing Authorization header with 401", async () => {
    const res = await request(buildTestApp()).get("/protected");
    expect(res.status).toBe(401);
  });

  it("rejects malformed Authorization header with 401", async () => {
    const res = await request(buildTestApp())
      .get("/protected")
      .set("Authorization", "Token abc.def.ghi");
    expect(res.status).toBe(401);
  });

  it("rejects invalidly signed token with 401", async () => {
    const badToken = jwt.sign({ role: "USER" }, "wrong-secret-key-for-signing", {
      algorithm: "HS256",
      subject: "user-1",
      expiresIn: "1h",
    });

    const res = await request(buildTestApp())
      .get("/protected")
      .set("Authorization", `Bearer ${badToken}`);
    expect(res.status).toBe(401);
  });

  it("rejects expired token with 401", async () => {
    const expiredToken = jwt.sign({ role: "USER" }, secret, {
      algorithm: "HS256",
      subject: "user-1",
      expiresIn: -10,
    });

    const res = await request(buildTestApp())
      .get("/protected")
      .set("Authorization", `Bearer ${expiredToken}`);
    expect(res.status).toBe(401);
  });

  it("rejects token signed with disallowed algorithm (HS384) with 401", async () => {
    const hs384Token = jwt.sign({ role: "USER" }, secret, {
      algorithm: "HS384",
      subject: "user-1",
      expiresIn: "1h",
    });

    const res = await request(buildTestApp())
      .get("/protected")
      .set("Authorization", `Bearer ${hs384Token}`);
    expect(res.status).toBe(401);
  });

  it("rejects token missing sub or invalid role claim with 401", async () => {
    const missingSub = jwt.sign({ role: "USER" }, secret, {
      algorithm: "HS256",
      expiresIn: "1h",
    });
    const invalidRole = jwt.sign({ role: "SUPERADMIN" }, secret, {
      algorithm: "HS256",
      subject: "user-1",
      expiresIn: "1h",
    });

    const res1 = await request(buildTestApp())
      .get("/protected")
      .set("Authorization", `Bearer ${missingSub}`);
    const res2 = await request(buildTestApp())
      .get("/protected")
      .set("Authorization", `Bearer ${invalidRole}`);

    expect(res1.status).toBe(401);
    expect(res2.status).toBe(401);
  });

  it("allows USER on authenticated route and rejects USER on admin route with 403", async () => {
    const userToken = tokenService.sign({ userId: "user-123", role: "USER" });
    const app = buildTestApp();

    const protectedRes = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${userToken}`);
    expect(protectedRes.status).toBe(200);
    expect(protectedRes.body.user).toEqual({ id: "user-123", role: "USER" });

    const adminRes = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${userToken}`);
    expect(adminRes.status).toBe(403);
  });

  it("allows ADMIN on admin route", async () => {
    const adminToken = tokenService.sign({ userId: "admin-123", role: "ADMIN" });

    const res = await request(buildTestApp())
      .get("/admin")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: "admin-123", role: "ADMIN" });
  });
});
