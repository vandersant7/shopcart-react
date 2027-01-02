import type { NextFunction, Request, Response } from "express";
import {
  CLIENT_HEADER_NAME,
  CLIENT_HEADER_VALUE,
} from "../services/sessionToken.js";
import { ApiError } from "./errors.js";

export function requireClientHeader(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (req.get(CLIENT_HEADER_NAME) !== CLIENT_HEADER_VALUE) {
    next(
      new ApiError(
        403,
        "csrf_protection",
        "Requisição bloqueada pela proteção contra falsificação.",
      ),
    );
    return;
  }
  next();
}
