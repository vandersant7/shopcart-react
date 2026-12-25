import type { CartItem } from "./product";

export function getCartTotal(cart: readonly CartItem[]): number {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

export function getCartItemCount(cart: readonly CartItem[]): number {
  return cart.reduce((total, item) => total + item.quantity, 0);
}
