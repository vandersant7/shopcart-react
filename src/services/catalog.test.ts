import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchProduct, fetchProducts } from "./catalog";

describe("catálogo pela API própria", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("monta busca, categoria e ordenação na query", async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ products: [] }, { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await fetchProducts({
      query: "fone bluetooth",
      category: "eletronicos",
      sort: "menor-preco",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/products?q=fone+bluetooth&categoria=eletronicos&ordenacao=menor-preco",
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("produto inexistente vira null", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          {
            error: {
              code: "product_not_found",
              message: "Produto não encontrado.",
            },
          },
          { status: 404 },
        ),
      ),
    );
    await expect(fetchProduct("nao-existe")).resolves.toBeNull();
  });
});
