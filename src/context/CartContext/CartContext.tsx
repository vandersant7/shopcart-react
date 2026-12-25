import { useEffect, useState, type ReactNode } from "react";
import { getCartItemCount, getCartTotalCents } from "../../domain/cart";
import type { CartItem, Product } from "../../domain/product";
import {
  CART_STORAGE_KEY,
  isCartItem,
  readStoredArray,
  writeStoredValue,
} from "../../domain/storage";
import { CartContext } from "./useCart";

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStoredArray(CART_STORAGE_KEY, isCartItem),
  );

  useEffect(() => {
    writeStoredValue(CART_STORAGE_KEY, cart);
  }, [cart]);

  const addToCart = (product: Product, quantity = 1): void => {
    const safeQuantity = Math.max(1, Math.floor(quantity));

    setCart((previous) => {
      const existingItem = previous.find((item) => item.id === product.id);

      if (existingItem) {
        return previous.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + safeQuantity }
            : item,
        );
      }

      return [...previous, { ...product, quantity: safeQuantity }];
    });
  };

  const removeFromCart = (productId: number): void => {
    setCart((previous) => previous.filter((item) => item.id !== productId));
  };

  const incrementItem = (productId: number): void => {
    setCart((previous) =>
      previous.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  };

  const decrementItem = (productId: number): void => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const getTotal = (): number => getCartTotalCents(cart);

  const clearCart = (): void => setCart([]);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        incrementItem,
        decrementItem,
        getTotal,
        clearCart,
        itemCount: getCartItemCount(cart),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
