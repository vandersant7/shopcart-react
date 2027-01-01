import { createHash, randomBytes } from "node:crypto";

export const SESSION_COOKIE_NAME = "shopcart_session";
export const CLIENT_HEADER_NAME = "x-shopcart-client";
export const CLIENT_HEADER_VALUE = "web";

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
