import type { CartItem, Product } from "./product";

export const CART_STORAGE_KEY = "shopcart:v1:cart";
export const FAVORITES_STORAGE_KEY = "shopcart:v1:favorites";
export const SESSION_STORAGE_KEY = "shopcart:v1:session";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isProduct(value: unknown): value is Product {
  if (!isRecord(value) || !isRecord(value.rating)) return false;
  return (
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.category === "string" &&
    typeof value.categoryLabel === "string" &&
    typeof value.image === "string" &&
    typeof value.priceUsd === "number" &&
    typeof value.priceBrlCents === "number" &&
    Number.isInteger(value.priceBrlCents) &&
    typeof value.rating.rate === "number" &&
    typeof value.rating.count === "number"
  );
}

export function isCartItem(value: unknown): value is CartItem {
  return (
    isProduct(value) &&
    typeof (value as CartItem).quantity === "number" &&
    Number.isInteger((value as CartItem).quantity) &&
    (value as CartItem).quantity > 0
  );
}

export function readStoredArray<T>(
  key: string,
  guard: (value: unknown) => value is T,
): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(guard);
  } catch {
    return [];
  }
}

export function writeStoredValue(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A loja continua funcionando em memória se o navegador bloquear o armazenamento.
  }
}
