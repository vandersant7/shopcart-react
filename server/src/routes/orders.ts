import { Router } from "express";
import type {
  PaymentMethod,
  PrismaClient,
} from "../generated/prisma/client.js";
import { ApiError } from "../middleware/errors.js";
import { requireClientHeader } from "../middleware/requireClientHeader.js";
import { authenticatedUser, requireAuth } from "../middleware/requireAuth.js";
import { fieldErrors } from "../validation/auth.js";
import { createOrderSchema } from "../validation/order.js";

const paymentMethodToDb: Record<string, PaymentMethod> = {
  pix: "pix",
  "cartao-entrega": "cartao_entrega",
  boleto: "boleto",
};

const paymentMethodFromDb: Record<PaymentMethod, string> = {
  pix: "pix",
  cartao_entrega: "cartao-entrega",
  boleto: "boleto",
};

interface OrderRecord {
  id: string;
  number: number;
  status: string;
  totalCents: number;
  paymentMethod: PaymentMethod;
  recipientName: string;
  street: string;
  streetNumber: string;
  complement: string | null;
  city: string;
  state: string;
  postalCode: string;
  createdAt: Date;
  items: Array<{
    id: string;
    productId: string;
    productName: string;
    unitPriceCents: number;
    quantity: number;
  }>;
}

export function toPublicOrder(order: OrderRecord) {
  return {
    id: order.id,
    number: order.number,
    status: order.status,
    totalCents: order.totalCents,
    paymentMethod: paymentMethodFromDb[order.paymentMethod],
    recipientName: order.recipientName,
    street: order.street,
    streetNumber: order.streetNumber,
    complement: order.complement,
    city: order.city,
    state: order.state,
    postalCode: order.postalCode,
    createdAt: order.createdAt.toISOString(),
    items: order.items,
  };
}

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
} as const;

export function createOrdersRouter(prisma: PrismaClient): Router {
  const router = Router();
  const auth = requireAuth(prisma);

  router.post("/orders", auth, requireClientHeader, async (req, res, next) => {
    try {
      const parsed = createOrderSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ApiError(
          422,
          "validation_error",
          "Confira os dados do pedido.",
          fieldErrors(parsed.error),
        );
      }
      const data = parsed.data;
      const user = authenticatedUser(res);

      const quantities = new Map<string, number>();
      for (const item of data.items) {
        quantities.set(
          item.productId,
          (quantities.get(item.productId) ?? 0) + item.quantity,
        );
      }

      const order = await prisma.$transaction(async (tx) => {
        const products = await tx.product.findMany({
          where: { id: { in: [...quantities.keys()] }, active: true },
        });
        if (products.length !== quantities.size) {
          throw new ApiError(
            422,
            "product_unavailable",
            "Um dos produtos não está mais disponível. Revise o carrinho.",
          );
        }

        let totalCents = 0;
        for (const product of products) {
          const quantity = quantities.get(product.id) ?? 0;
          const updated = await tx.product.updateMany({
            where: { id: product.id, stock: { gte: quantity } },
            data: { stock: { decrement: quantity } },
          });
          if (updated.count === 0) {
            throw new ApiError(
              409,
              "insufficient_stock",
              `Estoque insuficiente para ${product.name}.`,
            );
          }
          totalCents += product.priceCents * quantity;
        }

        return tx.order.create({
          data: {
            userId: user.id,
            totalCents,
            paymentMethod: paymentMethodToDb[data.paymentMethod] ?? "pix",
            recipientName: data.recipientName,
            street: data.street,
            streetNumber: data.streetNumber,
            complement: data.complement || null,
            city: data.city,
            state: data.state,
            postalCode: data.postalCode,
            items: {
              create: products.map((product) => ({
                productId: product.id,
                productName: product.name,
                unitPriceCents: product.priceCents,
                quantity: quantities.get(product.id) ?? 0,
              })),
            },
          },
          include: orderInclude,
        });
      });

      res.status(201).json({ order: toPublicOrder(order) });
    } catch (error) {
      next(error);
    }
  });

  router.get("/orders", auth, async (_req, res, next) => {
    try {
      const user = authenticatedUser(res);
      const orders = await prisma.order.findMany({
        where: { userId: user.id },
        include: orderInclude,
        orderBy: { createdAt: "desc" },
      });
      res.json({ orders: orders.map(toPublicOrder) });
    } catch (error) {
      next(error);
    }
  });

  router.get("/orders/:id", auth, async (req, res, next) => {
    try {
      const user = authenticatedUser(res);
      const order = await prisma.order.findFirst({
        where: { id: String(req.params.id), userId: user.id },
        include: orderInclude,
      });
      if (!order) {
        throw new ApiError(404, "order_not_found", "Pedido não encontrado.");
      }
      res.json({ order: toPublicOrder(order) });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
