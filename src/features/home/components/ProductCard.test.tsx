import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { CartProvider } from "../../../context/CartContext/CartContext";
import { FavoritesProvider } from "../../../context/FavoritesContext/FavoritesContext";
import { FeedbackProvider } from "../../../context/FeedbackContext/FeedbackContext";
import type { Product } from "../../../domain/product";
import ProductCard from "./ProductCard";

const product: Product = {
  id: "produto-1",
  slug: "mochila",
  name: "Mochila",
  description: "Descrição",
  priceCents: 27990,
  stock: 20,
  active: true,
  imagePath: "/products/mochila-urbana-trilha.webp",
  rating: { rate: 4.7, count: 204 },
  category: { id: "cat-1", name: "Esporte e lazer", slug: "esporte-e-lazer" },
};

describe("ProductCard", () => {
  it("adiciona ao carrinho e favorita com feedback", async () => {
    const user = userEvent.setup();
    window.localStorage.clear();

    render(
      <MemoryRouter>
        <CartProvider>
          <FavoritesProvider>
            <FeedbackProvider>
              <ProductCard product={product} />
            </FeedbackProvider>
          </FavoritesProvider>
        </CartProvider>
      </MemoryRouter>,
    );

    await user.click(
      screen.getByRole("button", { name: /adicionar ao carrinho/i }),
    );
    expect(
      await screen.findByText("Produto adicionado ao carrinho"),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem("shopcart:v2:cart")).toContain(
      '"quantity":1',
    );

    await user.click(
      screen.getByRole("button", { name: /favoritar mochila/i }),
    );
    expect(
      await screen.findByText("Produto favoritado", {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem("shopcart:v2:favorites")).toContain(
      "Mochila",
    );
  });
});
