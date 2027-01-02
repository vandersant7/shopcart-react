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
const adminEmail = `admin-etapa5-${stamp}@shopcart.local`;
const customerEmail = `cliente-etapa5-${stamp}@shopcart.local`;

const env: Env = {
  NODE_ENV: "test",
  PORT: 3333,
  DATABASE_URL: databaseUrl,
  WEB_ORIGIN: "http://localhost:5173",
  COOKIE_SECURE: false,
  SESSION_TTL_DAYS: 7,
};

describe.skipIf(!runDbTests)("área admin contra PostgreSQL", () => {
  beforeAll(async () => {
    if (prisma) {
      await seedDatabase(prisma, {
        ADMIN_NAME: "Admin Etapa 5",
        ADMIN_EMAIL: adminEmail,
        ADMIN_PASSWORD: "senha-admin-etapa5",
      });
    }
  });

  afterAll(async () => {
    if (prisma) {
      const users = await prisma.user.findMany({
        where: { email: { in: [adminEmail, customerEmail] } },
        select: { id: true },
      });
      await prisma.order.deleteMany({
        where: { userId: { in: users.map((user) => user.id) } },
      });
      await prisma.product.deleteMany({
        where: { slug: { startsWith: `produto-admin-${stamp}` } },
      });
      await prisma.user.deleteMany({
        where: { email: { in: [adminEmail, customerEmail] } },
      });
      await prisma.$disconnect();
    }
  });

  it("impõe 401/403 e gerencia produtos e pedidos", async () => {
    if (!prisma) throw new Error("Prisma não inicializado para o teste.");
    const app = createApp({
      env,
      prisma,
      checkDatabase: () => checkDatabase(prisma),
    });

    for (const path of ["/api/admin/products", "/api/admin/orders"]) {
      const response = await request(app).get(path);
      expect(response.status).toBe(401);
    }

    const customer = request.agent(app);
    const registered = await customer
      .post("/api/auth/register")
      .set("x-shopcart-client", "web")
      .send({
        name: "Cliente Etapa 5",
        email: customerEmail,
        password: "senha-cliente-etapa5",
      });
    expect(registered.status).toBe(201);
    expect(registered.body.user.role).toBe("customer");

    for (const path of ["/api/admin/products", "/api/admin/orders"]) {
      const response = await customer.get(path);
      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe("forbidden");
    }
    const forbiddenCreate = await customer
      .post("/api/admin/products")
      .set("x-shopcart-client", "web")
      .send({});
    expect(forbiddenCreate.status).toBe(403);

    const admin = request.agent(app);
    const logged = await admin
      .post("/api/auth/login")
      .set("x-shopcart-client", "web")
      .send({ email: adminEmail, password: "senha-admin-etapa5" });
    expect(logged.status).toBe(200);
    expect(logged.body.user.role).toBe("admin");

    const categories = await request(app).get("/api/categories");
    const categoryId = categories.body.categories[0].id as string;

    const created = await admin
      .post("/api/admin/products")
      .set("x-shopcart-client", "web")
      .send({
        name: `Produto Admin ${stamp}`,
        description: "Produto criado no teste da área administrativa.",
        priceCents: 12345,
        stock: 5,
        imagePath: "/products/fone-bluetooth-aurora.webp",
        categoryId,
      });
    expect(created.status).toBe(201);
    expect(created.body.product.slug).toBe(`produto-admin-${stamp}`);
    expect(created.body.product.rating).toEqual({ rate: 0, count: 0 });
    const productId = created.body.product.id as string;

    const invalidImage = await admin
      .post("/api/admin/products")
      .set("x-shopcart-client", "web")
      .send({
        name: "Produto Inválido",
        description: "Imagem fora da lista de arquivos existentes.",
        priceCents: 100,
        stock: 1,
        imagePath: "/products/nao-existe.webp",
        categoryId,
      });
    expect(invalidImage.status).toBe(422);

    const deactivated = await admin
      .patch(`/api/admin/products/${productId}`)
      .set("x-shopcart-client", "web")
      .send({ active: false, priceCents: 9999 });
    expect(deactivated.status).toBe(200);
    expect(deactivated.body.product.active).toBe(false);
    expect(deactivated.body.product.priceCents).toBe(9999);

    const publicDetail = await request(app).get(`/api/products/${productId}`);
    expect(publicDetail.status).toBe(404);
    const adminList = await admin.get("/api/admin/products");
    expect(
      adminList.body.products.some(
        (product: { id: string }) => product.id === productId,
      ),
    ).toBe(true);

    await admin
      .patch(`/api/admin/products/${productId}`)
      .set("x-shopcart-client", "web")
      .send({ active: true });

    const order = await customer
      .post("/api/orders")
      .set("x-shopcart-client", "web")
      .send({
        items: [{ productId, quantity: 2 }],
        paymentMethod: "boleto",
        recipientName: "Cliente Etapa 5",
        street: "Rua Exemplo",
        streetNumber: "123",
        city: "Salvador",
        state: "BA",
        postalCode: "40000000",
      });
    expect(order.status).toBe(201);
    const orderId = order.body.order.id as string;
    await expect(
      prisma.product.findUniqueOrThrow({ where: { id: productId } }),
    ).resolves.toMatchObject({ stock: 3 });

    const adminOrders = await admin.get("/api/admin/orders");
    const listed = adminOrders.body.orders.find(
      (candidate: { id: string }) => candidate.id === orderId,
    );
    expect(listed.customer.email).toBe(customerEmail);

    const confirmed = await admin
      .patch(`/api/admin/orders/${orderId}/status`)
      .set("x-shopcart-client", "web")
      .send({ status: "confirmed" });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body.order.status).toBe("confirmed");

    const cancelled = await admin
      .patch(`/api/admin/orders/${orderId}/status`)
      .set("x-shopcart-client", "web")
      .send({ status: "cancelled" });
    expect(cancelled.status).toBe(200);
    await expect(
      prisma.product.findUniqueOrThrow({ where: { id: productId } }),
    ).resolves.toMatchObject({ stock: 5 });

    const cancelAgain = await admin
      .patch(`/api/admin/orders/${orderId}/status`)
      .set("x-shopcart-client", "web")
      .send({ status: "cancelled" });
    expect(cancelAgain.status).toBe(409);
    await expect(
      prisma.product.findUniqueOrThrow({ where: { id: productId } }),
    ).resolves.toMatchObject({ stock: 5 });
  });
});
