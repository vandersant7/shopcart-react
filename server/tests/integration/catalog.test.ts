import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedDatabase } from "../../prisma/seed.js";
import { createApp } from "../../src/app.js";
import { checkDatabase, createPrismaClient } from "../../src/db.js";
import type { Env } from "../../src/env.js";

const runDbTests = process.env.RUN_DB_TESTS === "true";
const databaseUrl = process.env.DATABASE_URL ?? "";
const prisma = runDbTests ? createPrismaClient(databaseUrl) : null;

const env: Env = {
  NODE_ENV: "test",
  PORT: 3333,
  DATABASE_URL: databaseUrl,
  WEB_ORIGIN: "http://localhost:5173",
  COOKIE_SECURE: false,
  SESSION_TTL_DAYS: 7,
};

describe.skipIf(!runDbTests)("catálogo contra PostgreSQL", () => {
  beforeAll(async () => {
    if (prisma) await seedDatabase(prisma, {});
  });

  afterAll(async () => {
    await prisma?.$disconnect();
  });

  it("lista, busca sem acento, filtra, ordena e detalha", async () => {
    if (!prisma) throw new Error("Prisma não inicializado para o teste.");
    const app = createApp({
      env,
      prisma,
      checkDatabase: () => checkDatabase(prisma),
    });

    const all = await request(app).get("/api/products");
    expect(all.status).toBe(200);
    expect(all.body.products.length).toBeGreaterThanOrEqual(16);
    expect(all.body.products[0]).toMatchObject({
      priceCents: expect.any(Number),
      imagePath: expect.stringMatching(/^\/products\/.+\.webp$/),
      category: { slug: expect.any(String) },
    });
    expect(JSON.stringify(all.body)).not.toContain("searchText");

    const search = await request(app)
      .get("/api/products")
      .query({ q: "fone eletronicos" });
    expect(search.status).toBe(200);
    expect(search.body.products.map((p: { slug: string }) => p.slug)).toContain(
      "fone-bluetooth-aurora",
    );

    const accented = await request(app)
      .get("/api/products")
      .query({ q: "térmica" });
    expect(accented.body.products).toHaveLength(1);
    expect(accented.body.products[0].slug).toBe("garrafa-termica-cume");

    const category = await request(app)
      .get("/api/products")
      .query({ categoria: "casa-e-cozinha" });
    expect(category.body.products).toHaveLength(4);

    const cheapest = await request(app)
      .get("/api/products")
      .query({ ordenacao: "menor-preco" });
    const prices = cheapest.body.products.map(
      (p: { priceCents: number }) => p.priceCents,
    );
    expect(prices).toEqual([...prices].sort((a: number, b: number) => a - b));

    const invalidSort = await request(app)
      .get("/api/products")
      .query({ ordenacao: "qualquer" });
    expect(invalidSort.status).toBe(422);

    const firstId = all.body.products[0].id as string;
    const detail = await request(app).get(`/api/products/${firstId}`);
    expect(detail.status).toBe(200);
    expect(detail.body.product.id).toBe(firstId);

    const missing = await request(app).get("/api/products/nao-existe");
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe("product_not_found");

    const categories = await request(app).get("/api/categories");
    expect(categories.status).toBe(200);
    expect(categories.body.categories).toHaveLength(4);
  });
});
