import { describe, expect, it } from "vitest";
import { getCartItemCount, getCartTotalCents } from "./cart";
import { formatBrlCents } from "./money";
import type { CartItem } from "./product";

const item: CartItem = {
  ...{
    id: "produto-1",
    slug: "produto",
    name: "Produto",
    description: "Descrição",
    priceCents: 5495,
    stock: 10,
    active: true,
    imagePath: "/products/produto.webp",
    rating: { rate: 5, count: 1 },
    category: { id: "cat-1", name: "Eletrônicos", slug: "eletronicos" },
  },
  quantity: 3,
};

describe("dinheiro e carrinho", () => {
  it("formata centavos em reais", () => {
    expect(formatBrlCents(5495)).toContain("54,95");
  });

  it("soma unidades e total em centavos", () => {
    expect(getCartItemCount([item])).toBe(3);
    expect(getCartTotalCents([item])).toBe(16485);
  });
});
