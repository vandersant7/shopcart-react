import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { PrismaClient } from "../generated/prisma/client.js";
import { currentUser, type PublicUser } from "../services/currentUser.js";
import { ApiError } from "./errors.js";

export function requireAuth(prisma: PrismaClient): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await currentUser(prisma, req);
      if (!user) {
        throw new ApiError(
          401,
          "unauthenticated",
          "Entre na sua conta para continuar.",
        );
      }
      res.locals.user = user as PublicUser;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function authenticatedUser(res: Response): PublicUser {
  return res.locals.user as PublicUser;
}
