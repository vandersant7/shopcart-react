import type { CartItem, Product } from "./product";

export const CART_STORAGE_KEY = "shopcart:v2:cart";
export const FAVORITES_STORAGE_KEY = "shopcart:v2:favorites";
export const SESSION_STORAGE_KEY = "shopcart:v1:session";

const LEGACY_STORAGE_KEYS = [
  "shopcart:v1:cart",
  "shopcart:v1:favorites",
  SESSION_STORAGE_KEY,
];

export function discardLegacyStorage(): void {
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // A loja continua funcionando se o navegador bloquear o armazenamento.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isProduct(value: unknown): value is Product {
  if (
    !isRecord(value) ||
    !isRecord(value.rating) ||
    !isRecord(value.category)
  ) {
    return false;
  }
  return (
    typeof value.id === "string" &&
    typeof value.slug === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    typeof value.priceCents === "number" &&
    Number.isInteger(value.priceCents) &&
    typeof value.stock === "number" &&
    typeof value.active === "boolean" &&
    typeof value.imagePath === "string" &&
    typeof value.rating.rate === "number" &&
    typeof value.rating.count === "number" &&
    typeof value.category.id === "string" &&
    typeof value.category.name === "string" &&
    typeof value.category.slug === "string"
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
  discardLegacyStorage();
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
