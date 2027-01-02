import type { CatalogSort } from "../domain/catalog";
import type { Product, ProductCategory } from "../domain/product";
import { apiRequest, ApiRequestError } from "./api";

interface ProductsResponse {
  products: Product[];
}

interface ProductResponse {
  product: Product;
}

interface CategoriesResponse {
  categories: ProductCategory[];
}

export interface CatalogQuery {
  query: string;
  category: string;
  sort: CatalogSort;
}

export async function fetchProducts(
  { query, category, sort }: CatalogQuery,
  signal?: AbortSignal,
): Promise<Product[]> {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (category) params.set("categoria", category);
  if (sort !== "relevancia") params.set("ordenacao", sort);
  const suffix = params.size > 0 ? `?${params.toString()}` : "";
  const response = await apiRequest<ProductsResponse>(
    `/api/products${suffix}`,
    { signal: signal ?? null },
  );
  return response.products;
}

export async function fetchProduct(
  id: string,
  signal?: AbortSignal,
): Promise<Product | null> {
  try {
    const response = await apiRequest<ProductResponse>(
      `/api/products/${encodeURIComponent(id)}`,
      { signal: signal ?? null },
    );
    return response.product;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function fetchCategories(
  signal?: AbortSignal,
): Promise<ProductCategory[]> {
  const response = await apiRequest<CategoriesResponse>("/api/categories", {
    signal: signal ?? null,
  });
  return response.categories;
}
