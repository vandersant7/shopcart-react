import type { CheckoutFormData, PaymentMethod } from "../domain/checkout";
import type { Order } from "../domain/order";
import type { CartItem } from "../domain/product";
import { apiRequest } from "./api";

interface OrderResponse {
  order: Order;
}

interface OrdersResponse {
  orders: Order[];
}

export async function createOrder(
  cart: readonly CartItem[],
  form: CheckoutFormData,
  paymentMethod: PaymentMethod,
): Promise<Order> {
  const response = await apiRequest<OrderResponse>("/api/orders", {
    method: "POST",
    body: JSON.stringify({
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      paymentMethod,
      recipientName: form.nome,
      street: form.endereco,
      streetNumber: form.numero,
      complement: form.complemento || undefined,
      city: form.cidade,
      state: form.uf,
      postalCode: form.cep,
    }),
  });
  return response.order;
}

export async function fetchMyOrders(signal?: AbortSignal): Promise<Order[]> {
  const response = await apiRequest<OrdersResponse>("/api/orders", {
    signal: signal ?? null,
  });
  return response.orders;
}
