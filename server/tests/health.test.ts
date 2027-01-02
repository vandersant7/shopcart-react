import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import type { Env } from "../src/env.js";

const env: Env = {
  NODE_ENV: "test",
  PORT: 3333,
  DATABASE_URL: "postgresql://shopcart:shopcart@localhost:5432/shopcart_test",
  WEB_ORIGIN: "http://localhost:5173",
  COOKIE_SECURE: false,
  SESSION_TTL_DAYS: 7,
};

describe("GET /api/health", () => {
  it("responde ok quando o banco responde", async () => {
    const app = createApp({
      env,
      prisma: {} as never,
      checkDatabase: async () => undefined,
    });
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", database: "ok" });
  });

  it("responde 503 no formato de erro quando o banco falha", async () => {
    const app = createApp({
      env,
      prisma: {} as never,
      checkDatabase: async () => {
        throw new Error("connection refused");
      },
    });
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe("database_unavailable");
    expect(response.body.error.message).not.toContain("connection refused");
  });

  it("responde 404 padronizado para rota inexistente", async () => {
    const app = createApp({
      env,
      prisma: {} as never,
      checkDatabase: async () => undefined,
    });
    const response = await request(app).get("/api/nao-existe");
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("not_found");
  });
});
