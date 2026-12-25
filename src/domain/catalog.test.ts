import { describe, expect, it } from "vitest";
import { filterProducts, normalizeText } from "./catalog";
import type { Product } from "./product";

const products: Product[] = [
  {
    id: 1,
    title: "Mochila para notebook",
    description: "Compartimento acolchoado",
    category: "men's clothing",
    categoryLabel: "Roupas masculinas",
    image: "mochila.png",
    rating: { rate: 4.5, count: 10 },
    priceUsd: 100,
    priceBrlCents: 50000,
  },
  {
    id: 2,
    title: "Fone sem fio",
    description: "Áudio com cancelamento de ruído",
    category: "electronics",
    categoryLabel: "Eletrônicos",
    image: "fone.png",
    rating: { rate: 4.9, count: 20 },
    priceUsd: 50,
    priceBrlCents: 25000,
  },
];

describe("catálogo", () => {
  it("normaliza acentos e maiúsculas", () => {
    expect(normalizeText("Eletrônicos ÁUDIO")).toBe("eletronicos audio");
  });

  it("busca sem acento por categoria e descrição", () => {
    expect(
      filterProducts(products, {
        query: "eletronicos ruido",
        category: "",
        sort: "relevancia",
      }),
    ).toEqual([products[1]]);
  });

  it("filtra por categoria e ordena por menor preço", () => {
    expect(
      filterProducts(products, {
        query: "",
        category: "electronics",
        sort: "menor-preco",
      }),
    ).toEqual([products[1]]);
    expect(
      filterProducts(products, {
        query: "",
        category: "",
        sort: "menor-preco",
      }).map((product) => product.id),
    ).toEqual([2, 1]);
  });
});
