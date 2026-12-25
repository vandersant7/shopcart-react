import { describe, expect, it } from "vitest";
import { getCartItemCount, getCartTotalCents } from "./cart";
import { formatBrlCents, usdToBrlCents } from "./money";
import type { CartItem } from "./product";

const item: CartItem = {
  id: 1,
  title: "Produto",
  description: "Descrição",
  category: "electronics",
  categoryLabel: "Eletrônicos",
  image: "produto.png",
  rating: { rate: 5, count: 1 },
  priceUsd: 10.99,
  priceBrlCents: usdToBrlCents(10.99),
  quantity: 3,
};

describe("dinheiro e carrinho", () => {
  it("converte dólar para centavos com a cotação demonstrativa", () => {
    expect(usdToBrlCents(10.99)).toBe(5495);
    expect(formatBrlCents(5495)).toContain("54,95");
  });

  it("soma unidades e total em centavos", () => {
    expect(getCartItemCount([item])).toBe(3);
    expect(getCartTotalCents([item])).toBe(16485);
  });
});
