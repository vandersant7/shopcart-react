import type { PaymentMethod } from "./checkout";

export type OrderStatus = "pending" | "confirmed" | "cancelled";

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  unitPriceCents: number;
  quantity: number;
}

export interface Order {
  id: string;
  number: number;
  status: OrderStatus;
  totalCents: number;
  paymentMethod: PaymentMethod;
  recipientName: string;
  street: string;
  streetNumber: string;
  complement: string | null;
  city: string;
  state: string;
  postalCode: string;
  createdAt: string;
  items: OrderItem[];
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Pendente",
  confirmed: "Confirmado",
  cancelled: "Cancelado",
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  pix: "Pix (demonstração)",
  "cartao-entrega": "Cartão na entrega (demonstração)",
  boleto: "Boleto (demonstração)",
};
