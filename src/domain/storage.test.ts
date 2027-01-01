import { beforeEach, describe, expect, it } from "vitest";
import {
  CART_STORAGE_KEY,
  discardLegacyStorage,
  isProduct,
  readStoredArray,
} from "./storage";

describe("persistência", () => {
  beforeEach(() => window.localStorage.clear());

  it("ignora conteúdo inválido salvo no navegador", () => {
    window.localStorage.setItem("teste", "{invalido");
    expect(readStoredArray("teste", isProduct)).toEqual([]);
    window.localStorage.setItem("teste", JSON.stringify([{ id: "x" }]));
    expect(readStoredArray("teste", isProduct)).toEqual([]);
  });

  it("descarta carrinho, favoritos e sessão da Fase 1", () => {
    window.localStorage.setItem("shopcart:v1:cart", "[]");
    window.localStorage.setItem("shopcart:v1:favorites", "[]");
    window.localStorage.setItem("shopcart:v1:session", "{}");
    window.localStorage.setItem(CART_STORAGE_KEY, "[]");
    discardLegacyStorage();
    expect(window.localStorage.getItem("shopcart:v1:cart")).toBeNull();
    expect(window.localStorage.getItem("shopcart:v1:favorites")).toBeNull();
    expect(window.localStorage.getItem("shopcart:v1:session")).toBeNull();
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBe("[]");
    expect(CART_STORAGE_KEY).toBe("shopcart:v2:cart");
  });
});
