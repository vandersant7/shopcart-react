import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedDatabase } from "../../prisma/seed.js";
import { createApp } from "../../src/app.js";
import { checkDatabase, createPrismaClient } from "../../src/db.js";
import type { Env } from "../../src/env.js";

const runDbTests = process.env.RUN_DB_TESTS === "true";
const databaseUrl = process.env.DATABASE_URL ?? "";
const prisma = runDbTests ? createPrismaClient(databaseUrl) : null;
const stamp = Date.now();
const emailA = `pedidos-a-${stamp}@shopcart.local`;
const emailB = `pedidos-b-${stamp}@shopcart.local`;

const env: Env = {
  NODE_ENV: "test",
  PORT: 3333,
  DATABASE_URL: databaseUrl,
  WEB_ORIGIN: "http://localhost:5173",
  COOKIE_SECURE: false,
  SESSION_TTL_DAYS: 7,
};

const address = {
  paymentMethod: "pix",
  recipientName: "Pessoa Teste",
  street: "Rua Exemplo",
  streetNumber: "123",
  city: "Salvador",
  state: "ba",
  postalCode: "40000-000",
};

describe.skipIf(!runDbTests)("pedidos contra PostgreSQL", () => {
  beforeAll(async () => {
    if (prisma) await seedDatabase(prisma, {});
  });

  afterAll(async () => {
    const users = await prisma?.user.findMany({
      where: { email: { in: [emailA, emailB] } },
      select: { id: true },
    });
    await prisma?.order.deleteMany({
      where: { userId: { in: users?.map((user) => user.id) ?? [] } },
    });
    await prisma?.user.deleteMany({
      where: { email: { in: [emailA, emailB] } },
    });
    await prisma?.$disconnect();
  });

  it("cria com total do servidor, baixa estoque e isola usuários", async () => {
    if (!prisma) throw new Error("Prisma não inicializado para o teste.");
    const app = createApp({
      env,
      prisma,
      checkDatabase: () => checkDatabase(prisma),
    });

    const unauthenticated = await request(app).get("/api/orders");
    expect(unauthenticated.status).toBe(401);

    const agentA = request.agent(app);
    const agentB = request.agent(app);
    for (const [agent, email] of [
      [agentA, emailA],
      [agentB, emailB],
    ] as const) {
      const registered = await agent
        .post("/api/auth/register")
        .set("x-shopcart-client", "web")
        .send({ name: "Pessoa Teste", email, password: "senha-pedidos-123" });
      expect(registered.status).toBe(201);
    }

    const product = await prisma.product.findUniqueOrThrow({
      where: { slug: "mouse-sem-fio-orbita" },
    });
    const stockBefore = product.stock;

    const created = await agentA
      .post("/api/orders")
      .set("x-shopcart-client", "web")
      .send({
        ...address,
        totalCents: 1,
        items: [{ productId: product.id, quantity: 2, unitPriceCents: 1 }],
      });
    expect(created.status).toBe(201);
    expect(created.body.order.number).toBeGreaterThan(0);
    expect(created.body.order.totalCents).toBe(product.priceCents * 2);
    expect(created.body.order.status).toBe("pending");
    expect(created.body.order.state).toBe("BA");
    expect(created.body.order.postalCode).toBe("40000000");
    expect(created.body.order.items[0]).toMatchObject({
      productName: product.name,
      unitPriceCents: product.priceCents,
      quantity: 2,
    });

    const after = await prisma.product.findUniqueOrThrow({
      where: { id: product.id },
    });
    expect(after.stock).toBe(stockBefore - 2);

    const insufficient = await agentA
      .post("/api/orders")
      .set("x-shopcart-client", "web")
      .send({
        ...address,
        items: [{ productId: product.id, quantity: 99 }],
      });
    expect(insufficient.status).toBe(409);
    expect(insufficient.body.error.code).toBe("insufficient_stock");
    const unchanged = await prisma.product.findUniqueOrThrow({
      where: { id: product.id },
    });
    expect(unchanged.stock).toBe(stockBefore - 2);

    const listA = await agentA.get("/api/orders");
    expect(listA.body.orders).toHaveLength(1);
    const listB = await agentB.get("/api/orders");
    expect(listB.body.orders).toHaveLength(0);

    const detailB = await agentB.get(`/api/orders/${created.body.order.id}`);
    expect(detailB.status).toBe(404);
    const detailA = await agentA.get(`/api/orders/${created.body.order.id}`);
    expect(detailA.status).toBe(200);

    const invalid = await agentA
      .post("/api/orders")
      .set("x-shopcart-client", "web")
      .send({ ...address, postalCode: "123", items: [] });
    expect(invalid.status).toBe(422);
  });
});
