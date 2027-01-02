import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { Role } from "../generated/prisma/client.js";
import { ApiError } from "./errors.js";
import { authenticatedUser } from "./requireAuth.js";

export function requireRole(role: Role): RequestHandler {
  return (_req: Request, res: Response, next: NextFunction) => {
    if (authenticatedUser(res).role !== role) {
      next(
        new ApiError(
          403,
          "forbidden",
          "Você não tem permissão para acessar esta área.",
        ),
      );
      return;
    }
    next();
  };
}
