import { Router } from "express";
import type { OrderStatus, PrismaClient } from "../generated/prisma/client.js";
import { ApiError } from "../middleware/errors.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireClientHeader } from "../middleware/requireClientHeader.js";
import { requireRole } from "../middleware/requireRole.js";
import {
  buildProductSearchText,
  normalizeSearchText,
} from "../services/searchText.js";
import {
  createProductSchema,
  updateOrderStatusSchema,
  updateProductSchema,
} from "../validation/admin.js";
import { fieldErrors } from "../validation/auth.js";
import { toPublicProduct } from "./catalog.js";
import { toPublicOrder } from "./orders.js";

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
} as const;

const orderInclude = {
  items: {
    select: {
      id: true,
      productId: true,
      productName: true,
      unitPriceCents: true,
      quantity: true,
    },
  },
  user: { select: { id: true, name: true, email: true } },
} as const;

function slugify(name: string): string {
  return normalizeSearchText(name)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["cancelled"],
  cancelled: [],
};

export function createAdminRouter(prisma: PrismaClient): Router {
  const router = Router();
  const adminOnly = [requireAuth(prisma), requireRole("admin")];

  router.get("/admin/products", ...adminOnly, async (_req, res, next) => {
    try {
      const products = await prisma.product.findMany({
        include: productInclude,
        orderBy: [{ active: "desc" }, { name: "asc" }],
      });
      res.json({ products: products.map(toPublicProduct) });
    } catch (error) {
      next(error);
    }
  });

  router.post(
    "/admin/products",
    ...adminOnly,
    requireClientHeader,
    async (req, res, next) => {
      try {
        const parsed = createProductSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ApiError(
            422,
            "validation_error",
            "Confira os dados do produto.",
            fieldErrors(parsed.error),
          );
        }
        const data = parsed.data;
        const category = await prisma.category.findUnique({
          where: { id: data.categoryId },
        });
        if (!category) {
          throw new ApiError(
            422,
            "category_not_found",
            "Categoria não encontrada.",
            {
              categoryId: "Escolha uma categoria existente.",
            },
          );
        }

        const baseSlug = slugify(data.name) || "produto";
        let slug = baseSlug;
        for (let suffix = 2; ; suffix += 1) {
          const existing = await prisma.product.findUnique({
            where: { slug },
            select: { id: true },
          });
          if (!existing) break;
          slug = `${baseSlug}-${suffix}`;
        }

        const product = await prisma.product.create({
          data: {
            slug,
            name: data.name,
            description: data.description,
            priceCents: data.priceCents,
            stock: data.stock,
            imagePath: data.imagePath,
            ratingRate: 0,
            ratingCount: 0,
            searchText: buildProductSearchText({
              name: data.name,
              description: data.description,
              categoryName: category.name,
            }),
            categoryId: category.id,
          },
          include: productInclude,
        });
        res.status(201).json({ product: toPublicProduct(product) });
      } catch (error) {
        next(error);
      }
    },
  );

  router.patch(
    "/admin/products/:id",
    ...adminOnly,
    requireClientHeader,
    async (req, res, next) => {
      try {
        const parsed = updateProductSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ApiError(
            422,
            "validation_error",
            "Confira os dados do produto.",
            fieldErrors(parsed.error),
          );
        }
        const data = parsed.data;
        const current = await prisma.product.findUnique({
          where: { id: String(req.params.id) },
          include: productInclude,
        });
        if (!current) {
          throw new ApiError(
            404,
            "product_not_found",
            "Produto não encontrado.",
          );
        }

        let category = current.category;
        if (data.categoryId && data.categoryId !== current.categoryId) {
          const found = await prisma.category.findUnique({
            where: { id: data.categoryId },
          });
          if (!found) {
            throw new ApiError(
              422,
              "category_not_found",
              "Categoria não encontrada.",
              { categoryId: "Escolha uma categoria existente." },
            );
          }
          category = found;
        }

        const name = data.name ?? current.name;
        const description = data.description ?? current.description;
        const product = await prisma.product.update({
          where: { id: current.id },
          data: {
            name,
            description,
            priceCents: data.priceCents ?? current.priceCents,
            stock: data.stock ?? current.stock,
            imagePath: data.imagePath ?? current.imagePath,
            active: data.active ?? current.active,
            categoryId: category.id,
            searchText: buildProductSearchText({
              name,
              description,
              categoryName: category.name,
            }),
          },
          include: productInclude,
        });
        res.json({ product: toPublicProduct(product) });
      } catch (error) {
        next(error);
      }
    },
  );

  router.get("/admin/orders", ...adminOnly, async (_req, res, next) => {
    try {
      const orders = await prisma.order.findMany({
        include: orderInclude,
        orderBy: { createdAt: "desc" },
      });
      res.json({
        orders: orders.map((order) => ({
          ...toPublicOrder(order),
          customer: order.user,
        })),
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch(
    "/admin/orders/:id/status",
    ...adminOnly,
    requireClientHeader,
    async (req, res, next) => {
      try {
        const parsed = updateOrderStatusSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new ApiError(
            422,
            "validation_error",
            "Confira o status informado.",
            fieldErrors(parsed.error),
          );
        }
        const nextStatus = parsed.data.status;
        const orderId = String(req.params.id);

        const order = await prisma.$transaction(async (tx) => {
          const current = await tx.order.findUnique({
            where: { id: orderId },
            include: orderInclude,
          });
          if (!current) {
            throw new ApiError(
              404,
              "order_not_found",
              "Pedido não encontrado.",
            );
          }
          if (!allowedTransitions[current.status].includes(nextStatus)) {
            throw new ApiError(
              409,
              "invalid_order_transition",
              "Esta mudança de status não é permitida para o pedido.",
            );
          }

          const updated = await tx.order.updateMany({
            where: { id: orderId, status: current.status },
            data: { status: nextStatus },
          });
          if (updated.count === 0) {
            throw new ApiError(
              409,
              "invalid_order_transition",
              "O status do pedido mudou. Atualize a lista e tente novamente.",
            );
          }

          if (nextStatus === "cancelled") {
            for (const item of current.items) {
              await tx.product.update({
                where: { id: item.productId },
                data: { stock: { increment: item.quantity } },
              });
            }
          }

          return tx.order.findUniqueOrThrow({
            where: { id: orderId },
            include: orderInclude,
          });
        });

        res.json({
          order: { ...toPublicOrder(order), customer: order.user },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
