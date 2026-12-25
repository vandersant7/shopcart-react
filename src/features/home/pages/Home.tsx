import { Clear, Search } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  TextField,
  Typography,
  type SelectChangeEvent,
} from "@mui/material";
import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  filterProducts,
  getCategoryLabel,
  isCatalogSort,
  type CatalogSort,
} from "../../../domain/catalog";
import type { Product } from "../../../domain/product";
import { fetchProducts } from "../../../services/fakestore";
import Hero from "../components/Hero";
import ProductList from "../components/ProductList";

type LoadState = "loading" | "ready" | "error";

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [reloadCount, setReloadCount] = useState(0);

  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("categoria") ?? "";
  const sortParam = searchParams.get("ordenacao");
  const sort: CatalogSort = isCatalogSort(sortParam) ? sortParam : "relevancia";

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts(controller.signal)
      .then((data) => {
        setProducts(data);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setLoadState("error");
      });

    return () => controller.abort();
  }, [reloadCount]);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))],
    [products],
  );

  const filteredProducts = useMemo(
    () => filterProducts(products, { query, category, sort }),
    [products, query, category, sort],
  );

  const updateParams = (changes: Record<string, string>): void => {
    const next = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });

    setSearchParams(next, { replace: true });
  };

  const clearFilters = (): void => setSearchParams({}, { replace: true });

  return (
    <Box>
      <Hero />
      <Container maxWidth="lg" id="produtos" sx={{ pb: 6 }}>
        <Stack spacing={2} sx={{ mb: 3 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: 2,
              alignItems: { md: "center" },
            }}
          >
            <TextField
              label="Buscar por nome, categoria ou descrição"
              value={query}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                updateParams({ q: event.target.value })
              }
              fullWidth
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search aria-hidden="true" />
                    </InputAdornment>
                  ),
                  endAdornment: query ? (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="Limpar busca"
                        edge="end"
                        onClick={() => updateParams({ q: "" })}
                      >
                        <Clear />
                      </IconButton>
                    </InputAdornment>
                  ) : undefined,
                },
              }}
            />
            <FormControl sx={{ minWidth: { xs: "100%", md: 220 } }}>
              <InputLabel id="ordenacao-label">Ordenar por</InputLabel>
              <Select
                labelId="ordenacao-label"
                label="Ordenar por"
                value={sort}
                onChange={(event: SelectChangeEvent<CatalogSort>) =>
                  updateParams({ ordenacao: event.target.value })
                }
              >
                <MenuItem value="relevancia">Relevância</MenuItem>
                <MenuItem value="menor-preco">Menor preço</MenuItem>
                <MenuItem value="maior-preco">Maior preço</MenuItem>
                <MenuItem value="nome">Nome</MenuItem>
                <MenuItem value="avaliacao">Melhor avaliação</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
            aria-label="Categorias"
          >
            <Chip
              label="Todas"
              color={!category ? "primary" : "default"}
              variant={!category ? "filled" : "outlined"}
              onClick={() => updateParams({ categoria: "" })}
            />
            {categories.map((item) => (
              <Chip
                key={item}
                label={getCategoryLabel(item)}
                color={category === item ? "primary" : "default"}
                variant={category === item ? "filled" : "outlined"}
                onClick={() => updateParams({ categoria: item })}
              />
            ))}
          </Stack>

          <Typography variant="body2" color="text.secondary">
            Preços demonstrativos convertidos dos valores em dólar da FakeStore
            API pela cotação fixa de US$ 1 = R$ 5,00, sem valor comercial.
          </Typography>
        </Stack>

        {loadState === "loading" && (
          <Grid container spacing={2} aria-label="Carregando produtos">
            {Array.from({ length: 8 }, (_, index) => (
              <Grid key={index} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <Skeleton variant="rounded" height={360} />
              </Grid>
            ))}
          </Grid>
        )}

        {loadState === "error" && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                onClick={() => {
                  setLoadState("loading");
                  setReloadCount((count) => count + 1);
                }}
              >
                Tentar novamente
              </Button>
            }
          >
            Não foi possível carregar os produtos agora.
          </Alert>
        )}

        {loadState === "ready" && (
          <>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2 }}
              aria-live="polite"
            >
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1
                ? "produto encontrado"
                : "produtos encontrados"}
            </Typography>
            {filteredProducts.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 8 }}>
                <Typography variant="h6" gutterBottom>
                  Nenhum produto encontrado
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  Tente outro termo ou limpe os filtros selecionados.
                </Typography>
                <Button variant="contained" onClick={clearFilters}>
                  Limpar busca e filtros
                </Button>
              </Box>
            ) : (
              <ProductList products={filteredProducts} />
            )}
          </>
        )}
      </Container>
    </Box>
  );
}
