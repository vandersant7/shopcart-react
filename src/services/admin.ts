import type { Order, OrderStatus } from "../domain/order";
import type { Product } from "../domain/product";
import { apiRequest } from "./api";

export interface AdminOrder extends Order {
  customer: { id: string; name: string; email: string };
}

export interface ProductInput {
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  imagePath: string;
  categoryId: string;
}

export const productImagePaths = [
  "/products/barbeador-eletrico-prisma.webp",
  "/products/bola-de-futebol-campo.webp",
  "/products/cafeteira-compacta-serra.webp",
  "/products/caixa-de-som-mare.webp",
  "/products/fone-bluetooth-aurora.webp",
  "/products/garrafa-termica-cume.webp",
  "/products/jogo-de-panelas-terra.webp",
  "/products/kit-skincare-brisa.webp",
  "/products/luminaria-de-mesa-lume.webp",
  "/products/mochila-urbana-trilha.webp",
  "/products/mouse-sem-fio-orbita.webp",
  "/products/organizador-modular-ninho.webp",
  "/products/perfume-citrico-litoral.webp",
  "/products/secador-de-cabelo-vento.webp",
  "/products/tapete-de-yoga-rio.webp",
  "/products/teclado-mecanico-vetor.webp",
] as const;

export async function fetchAdminProducts(
  signal?: AbortSignal,
): Promise<Product[]> {
  const response = await apiRequest<{ products: Product[] }>(
    "/api/admin/products",
    { signal: signal ?? null },
  );
  return response.products;
}

export async function createAdminProduct(
  input: ProductInput,
): Promise<Product> {
  const response = await apiRequest<{ product: Product }>(
    "/api/admin/products",
    { method: "POST", body: JSON.stringify(input) },
  );
  return response.product;
}

export async function updateAdminProduct(
  id: string,
  input: Partial<ProductInput> & { active?: boolean },
): Promise<Product> {
  const response = await apiRequest<{ product: Product }>(
    `/api/admin/products/${encodeURIComponent(id)}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return response.product;
}

export async function fetchAdminOrders(
  signal?: AbortSignal,
): Promise<AdminOrder[]> {
  const response = await apiRequest<{ orders: AdminOrder[] }>(
    "/api/admin/orders",
    { signal: signal ?? null },
  );
  return response.orders;
}

export async function updateAdminOrderStatus(
  id: string,
  status: Exclude<OrderStatus, "pending">,
): Promise<AdminOrder> {
  const response = await apiRequest<{ order: AdminOrder }>(
    `/api/admin/orders/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
  );
  return response.order;
}
