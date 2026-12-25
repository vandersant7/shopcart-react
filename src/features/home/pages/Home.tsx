import { Box, TextField } from "@mui/material";
import { useEffect, useState, type ChangeEvent } from "react";
import type { Product } from "../../../domain/product";
import Hero from "../components/Hero";
import ProductList from "../components/ProductList";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((response) => response.json() as Promise<Product[]>)
      .then((data) => setProducts(data));
  }, []);

  const filteredProducts = products.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase()),
  );

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setSearch(event.target.value);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Hero />
      <Box id="produtos">
        <TextField
          label="Buscar produto"
          variant="outlined"
          fullWidth
          sx={{ mb: 2 }}
          value={search}
          onChange={handleSearchChange}
        />
        <ProductList products={filteredProducts} />
      </Box>
    </Box>
  );
}
