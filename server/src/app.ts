import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { Env } from "./env.js";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import type { PrismaClient } from "./generated/prisma/client.js";
import { createAdminRouter } from "./routes/admin.js";
import { createAuthRouter } from "./routes/auth.js";
import { createCatalogRouter } from "./routes/catalog.js";
import { createOrdersRouter } from "./routes/orders.js";
import { createHealthRouter } from "./routes/health.js";

export interface AppDependencies {
  env: Env;
  prisma: PrismaClient;
  checkDatabase: () => Promise<void>;
}

export function createApp(deps: AppDependencies): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin: deps.env.WEB_ORIGIN,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  app.use("/api", createHealthRouter({ checkDatabase: deps.checkDatabase }));
  app.use("/api", createAuthRouter({ env: deps.env, prisma: deps.prisma }));
  app.use("/api", createCatalogRouter(deps.prisma));
  app.use("/api", createOrdersRouter(deps.prisma));
  app.use("/api", createAdminRouter(deps.prisma));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
