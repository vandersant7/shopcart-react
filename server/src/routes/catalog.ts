import { Router } from "express";
import { z } from "zod";
import type { PrismaClient } from "../generated/prisma/client.js";
import { ApiError } from "../middleware/errors.js";
import { normalizeSearchText } from "../services/searchText.js";
import { fieldErrors } from "../validation/auth.js";

const productsQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  categoria: z.string().trim().max(80).optional(),
  ordenacao: z
    .enum(["relevancia", "menor-preco", "maior-preco", "nome", "avaliacao"])
    .default("relevancia"),
});

interface ProductRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  imagePath: string;
  ratingRate: number;
  active: boolean;
  ratingCount: number;
  category: { id: string; name: string; slug: string };
}

export function toPublicProduct(product: ProductRecord) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    priceCents: product.priceCents,
    stock: product.stock,
    active: product.active,
    imagePath: product.imagePath,
    rating: { rate: product.ratingRate, count: product.ratingCount },
    category: product.category,
  };
}

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
} as const;

export function createCatalogRouter(prisma: PrismaClient): Router {
  const router = Router();

  router.get("/products", async (req, res, next) => {
    try {
      const parsed = productsQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        throw new ApiError(
          422,
          "validation_error",
          "Confira os filtros informados.",
          fieldErrors(parsed.error),
        );
      }
      const { q, categoria, ordenacao } = parsed.data;
      const terms = q
        ? normalizeSearchText(q).split(/\s+/).filter(Boolean)
        : [];

      const orderBy =
        ordenacao === "menor-preco"
          ? [{ priceCents: "asc" as const }]
          : ordenacao === "maior-preco"
            ? [{ priceCents: "desc" as const }]
            : ordenacao === "nome"
              ? [{ name: "asc" as const }]
              : ordenacao === "avaliacao"
                ? [
                    { ratingRate: "desc" as const },
                    { ratingCount: "desc" as const },
                  ]
                : [{ createdAt: "asc" as const }, { name: "asc" as const }];

      const products = await prisma.product.findMany({
        where: {
          active: true,
          ...(categoria ? { category: { slug: categoria } } : {}),
          ...(terms.length > 0
            ? {
                AND: terms.map((term) => ({
                  searchText: { contains: term },
                })),
              }
            : {}),
        },
        include: productInclude,
        orderBy,
      });

      res.json({ products: products.map(toPublicProduct) });
    } catch (error) {
      next(error);
    }
  });

  router.get("/products/:id", async (req, res, next) => {
    try {
      const product = await prisma.product.findFirst({
        where: { id: req.params.id, active: true },
        include: productInclude,
      });
      if (!product) {
        throw new ApiError(404, "product_not_found", "Produto não encontrado.");
      }
      res.json({ product: toPublicProduct(product) });
    } catch (error) {
      next(error);
    }
  });

  router.get("/categories", async (_req, res, next) => {
    try {
      const categories = await prisma.category.findMany({
        select: { id: true, name: true, slug: true },
        orderBy: { name: "asc" },
      });
      res.json({ categories });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
