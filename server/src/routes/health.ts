import { Router } from "express";

export interface HealthDependencies {
  checkDatabase: () => Promise<void>;
}

export function createHealthRouter(deps: HealthDependencies): Router {
  const router = Router();

  router.get("/health", async (_req, res) => {
    try {
      await deps.checkDatabase();
      res.json({ status: "ok", database: "ok" });
    } catch {
      res.status(503).json({
        error: {
          code: "database_unavailable",
          message: "Banco de dados indisponível.",
        },
      });
    }
  });

  return router;
}
