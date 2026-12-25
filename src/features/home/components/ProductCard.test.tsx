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
  id: 1,
  title: "Mochila",
  description: "Descrição",
  category: "men's clothing",
  categoryLabel: "Roupas masculinas",
  image: "mochila.png",
  rating: { rate: 4.5, count: 10 },
  priceUsd: 100,
  priceBrlCents: 50000,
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
    expect(window.localStorage.getItem("shopcart:v1:cart")).toContain(
      '"quantity":1',
    );

    await user.click(
      screen.getByRole("button", { name: /favoritar mochila/i }),
    );
    expect(
      await screen.findByText("Produto favoritado", {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem("shopcart:v1:favorites")).toContain(
      "Mochila",
    );
  });
});
