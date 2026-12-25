import { useEffect, useState, type ReactNode } from "react";
import type { Product } from "../../domain/product";
import {
  FAVORITES_STORAGE_KEY,
  isProduct,
  readStoredArray,
  writeStoredValue,
} from "../../domain/storage";
import { FavoritesContext } from "./useFavorites";

interface FavoritesProviderProps {
  children: ReactNode;
}

export function FavoritesProvider({ children }: FavoritesProviderProps) {
  const [favorites, setFavorites] = useState<Product[]>(() =>
    readStoredArray(FAVORITES_STORAGE_KEY, isProduct),
  );

  useEffect(() => {
    writeStoredValue(FAVORITES_STORAGE_KEY, favorites);
  }, [favorites]);

  const isFavorite = (productId: number): boolean =>
    favorites.some((product) => product.id === productId);

  const toggleFavorite = (product: Product): void => {
    setFavorites((previous) =>
      previous.some((candidate) => candidate.id === product.id)
        ? previous.filter((candidate) => candidate.id !== product.id)
        : [...previous, product],
    );
  };

  return (
    <FavoritesContext.Provider
      value={{ favorites, isFavorite, toggleFavorite }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}
