import type { CartItem } from "./product";

export function getCartTotalCents(cart: readonly CartItem[]): number {
  return cart.reduce(
    (total, item) => total + item.priceBrlCents * item.quantity,
    0,
  );
}

export function getCartItemCount(cart: readonly CartItem[]): number {
  return cart.reduce((total, item) => total + item.quantity, 0);
}
