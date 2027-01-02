import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { checkDatabase, createPrismaClient } from "../../src/db.js";
import type { Env } from "../../src/env.js";

const runDbTests = process.env.RUN_DB_TESTS === "true";
const databaseUrl = process.env.DATABASE_URL ?? "";
const prisma = runDbTests ? createPrismaClient(databaseUrl) : null;
const email = `auth-teste-${Date.now()}@shopcart.local`;
const password = "senha-auth-teste-123";

const env: Env = {
  NODE_ENV: "test",
  PORT: 3333,
  DATABASE_URL: databaseUrl,
  WEB_ORIGIN: "http://localhost:5173",
  COOKIE_SECURE: false,
  SESSION_TTL_DAYS: 7,
};

describe.skipIf(!runDbTests)("autenticação contra PostgreSQL", () => {
  beforeAll(async () => {
    await prisma?.user.deleteMany({ where: { email } });
  });

  afterAll(async () => {
    await prisma?.user.deleteMany({ where: { email } });
    await prisma?.$disconnect();
  });

  it("cadastra, reconhece a sessão, rejeita duplicado e encerra no logout", async () => {
    if (!prisma) throw new Error("Prisma não inicializado para o teste.");
    const app = createApp({
      env,
      prisma,
      checkDatabase: () => checkDatabase(prisma),
    });
    const agent = request.agent(app);

    const withoutHeader = await agent
      .post("/api/auth/register")
      .send({ name: "Usuária Teste", email, password });
    expect(withoutHeader.status).toBe(403);
    expect(withoutHeader.body.error.code).toBe("csrf_protection");

    const shortPassword = await agent
      .post("/api/auth/register")
      .set("x-shopcart-client", "web")
      .send({ name: "Usuária Teste", email, password: "curta" });
    expect(shortPassword.status).toBe(422);
    expect(shortPassword.body.error.fields.password).toContain("8 caracteres");

    const registered = await agent
      .post("/api/auth/register")
      .set("x-shopcart-client", "web")
      .send({ name: "Usuária Teste", email, password });
    expect(registered.status).toBe(201);
    expect(registered.body.user).toMatchObject({
      name: "Usuária Teste",
      email,
      role: "customer",
    });
    expect(JSON.stringify(registered.body)).not.toContain(password);
    const cookie = registered.headers["set-cookie"]?.[0] ?? "";
    expect(cookie).toContain("shopcart_session=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");

    const stored = await prisma.user.findUnique({ where: { email } });
    if (!stored) throw new Error("Usuário de teste não foi criado.");
    expect(stored.passwordHash).toContain("$argon2id$");
    expect(stored.passwordHash).not.toContain(password);
    const sessions = await prisma.session.findMany({
      where: { userId: stored.id },
    });
    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.tokenHash).toMatch(/^[a-f0-9]{64}$/);

    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);

    const duplicate = await request(app)
      .post("/api/auth/register")
      .set("x-shopcart-client", "web")
      .send({ name: "Outra Pessoa", email, password });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe("email_already_registered");

    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .set("x-shopcart-client", "web")
      .send({ email, password: "senha-errada-123" });
    const unknownEmail = await request(app)
      .post("/api/auth/login")
      .set("x-shopcart-client", "web")
      .send({ email: "ninguem@shopcart.local", password });
    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);

    const logout = await agent
      .post("/api/auth/logout")
      .set("x-shopcart-client", "web");
    expect(logout.status).toBe(204);
    await expect(
      prisma.session.count({ where: { userId: stored.id } }),
    ).resolves.toBe(0);

    const meAfterLogout = await agent.get("/api/auth/me");
    expect(meAfterLogout.status).toBe(401);

    const invalidSession = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "shopcart_session=token-invalido");
    expect(invalidSession.status).toBe(401);

    const login = await agent
      .post("/api/auth/login")
      .set("x-shopcart-client", "web")
      .send({ email: email.toUpperCase(), password });
    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe(email);
  });
});
