import { describe, expect, it } from "vitest";
import { seedCategories, seedProducts } from "../prisma/seed-data.js";
import { loadEnv } from "../src/env.js";
import {
  hashPassword,
  verifyPassword,
} from "../src/services/passwordHasher.js";
import {
  buildProductSearchText,
  normalizeSearchText,
} from "../src/services/searchText.js";

describe("fundação do servidor", () => {
  it("normaliza busca sem acento", () => {
    expect(normalizeSearchText("  Eletrônicos   ÁUDIO ")).toBe(
      "eletronicos audio",
    );
    expect(
      buildProductSearchText({
        name: "Fone Bluetooth",
        description: "Cancelamento de ruído",
        categoryName: "Eletrônicos",
      }),
    ).toContain("cancelamento de ruido");
  });

  it("valida variáveis de ambiente obrigatórias", () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL/);
    const env = loadEnv({
      DATABASE_URL: "postgresql://localhost/shopcart",
      COOKIE_SECURE: "true",
      SESSION_TTL_DAYS: "7",
    });
    expect(env.COOKIE_SECURE).toBe(true);
    expect(env.SESSION_TTL_DAYS).toBe(7);
  });

  it("gera hash Argon2id verificável e nunca igual à senha", async () => {
    const hash = await hashPassword("senha-de-teste-123");
    expect(hash).toContain("$argon2id$");
    expect(hash).not.toContain("senha-de-teste-123");
    await expect(verifyPassword(hash, "senha-de-teste-123")).resolves.toBe(
      true,
    );
    await expect(verifyPassword(hash, "outra-senha")).resolves.toBe(false);
  });

  it("seed tem slugs únicos, categorias existentes e valores positivos", () => {
    const categorySlugs = new Set(seedCategories.map((c) => c.slug));
    const productSlugs = seedProducts.map((p) => p.slug);
    expect(new Set(productSlugs).size).toBe(productSlugs.length);
    expect(seedProducts.length).toBeGreaterThanOrEqual(12);
    for (const product of seedProducts) {
      expect(categorySlugs.has(product.categorySlug)).toBe(true);
      expect(product.priceCents).toBeGreaterThan(0);
      expect(product.stock).toBeGreaterThanOrEqual(0);
      expect(product.ratingRate).toBeGreaterThanOrEqual(0);
      expect(product.ratingRate).toBeLessThanOrEqual(5);
    }
  });
});
