import { getCategoryLabel } from "../domain/catalog";
import { usdToBrlCents } from "../domain/money";
import type { Product } from "../domain/product";

const API_BASE_URL = "https://fakestoreapi.com";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseProduct(value: unknown): Product {
  if (!isRecord(value)) {
    throw new Error("Produto inválido retornado pela API");
  }

  const { id, title, price, description, category, image, rating } = value;

  if (
    typeof id !== "number" ||
    typeof title !== "string" ||
    typeof price !== "number" ||
    typeof description !== "string" ||
    typeof category !== "string" ||
    typeof image !== "string" ||
    !isRecord(rating) ||
    typeof rating.rate !== "number" ||
    typeof rating.count !== "number"
  ) {
    throw new Error("Produto inválido retornado pela API");
  }

  return {
    id,
    title,
    description,
    category,
    categoryLabel: getCategoryLabel(category),
    image,
    rating: { rate: rating.rate, count: rating.count },
    priceUsd: price,
    priceBrlCents: usdToBrlCents(price),
  };
}

async function fetchJson(path: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal });

  if (!response.ok) {
    throw new Error(`A API respondeu com status ${response.status}`);
  }

  return response.json() as Promise<unknown>;
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const data = await fetchJson("/products", signal);

  if (!Array.isArray(data)) {
    throw new Error("Lista de produtos inválida retornada pela API");
  }

  return data.map(parseProduct);
}

export async function fetchProduct(
  id: string,
  signal?: AbortSignal,
): Promise<Product | null> {
  const data = await fetchJson(`/products/${encodeURIComponent(id)}`, signal);

  if (data === null || data === "") {
    return null;
  }

  return parseProduct(data);
}
