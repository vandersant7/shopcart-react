import { afterAll, describe, expect, it } from "vitest";
import { seedDatabase } from "../../prisma/seed.js";
import { seedCategories, seedProducts } from "../../prisma/seed-data.js";
import { createPrismaClient } from "../../src/db.js";

const runDbTests = process.env.RUN_DB_TESTS === "true";
const databaseUrl = process.env.DATABASE_URL ?? "";
const prisma = runDbTests ? createPrismaClient(databaseUrl) : null;

describe.skipIf(!runDbTests)("seed contra PostgreSQL", () => {
  afterAll(async () => {
    await prisma?.$disconnect();
  });

  it("cria categorias, produtos e admin uma única vez", async () => {
    if (!prisma) throw new Error("Prisma não inicializado para o teste.");
    const adminEnv = {
      ADMIN_NAME: "Admin Teste",
      ADMIN_EMAIL: "admin-teste@shopcart.local",
      ADMIN_PASSWORD: "senha-admin-teste-123",
    };

    await seedDatabase(prisma, adminEnv);
    const secondRun = await seedDatabase(prisma, adminEnv);

    expect(secondRun.categoriesCreated).toBe(0);
    expect(secondRun.productsCreated).toBe(0);
    expect(secondRun.adminCreated).toBe(false);
    await expect(prisma.category.count()).resolves.toBe(seedCategories.length);
    await expect(prisma.product.count()).resolves.toBeGreaterThanOrEqual(
      seedProducts.length,
    );

    const admin = await prisma.user.findUnique({
      where: { email: adminEnv.ADMIN_EMAIL },
    });
    expect(admin?.role).toBe("admin");
    expect(admin?.passwordHash).toContain("$argon2id$");
    expect(admin?.passwordHash).not.toContain(adminEnv.ADMIN_PASSWORD);
  });
});
