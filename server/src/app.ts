import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import type { Env } from "./env.js";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { createHealthRouter } from "./routes/health.js";

export interface AppDependencies {
  env: Env;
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

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
