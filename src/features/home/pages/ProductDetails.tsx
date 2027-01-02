import { Add, Favorite, FavoriteBorder, Remove } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CardMedia,
  Chip,
  Container,
  Grid,
  IconButton,
  Rating,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../../../context/CartContext/useCart";
import { useFavorites } from "../../../context/FavoritesContext/useFavorites";
import { useFeedback } from "../../../context/FeedbackContext/useFeedback";
import { formatBrlCents } from "../../../domain/money";
import type { Product } from "../../../domain/product";
import { fetchProduct } from "../../../services/catalog";

type LoadState = "loading" | "ready" | "not-found" | "error";

export default function ProductDetails() {
  const { id = "" } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showFeedback } = useFeedback();
  const [product, setProduct] = useState<Product | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadedKey, setLoadedKey] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const requestKey = `${id}:${reloadCount}`;

    fetchProduct(id, controller.signal)
      .then((data) => {
        setProduct(data);
        setLoadedKey(requestKey);
        setLoadState(data ? "ready" : "not-found");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setLoadedKey(requestKey);
        setLoadState("error");
      });

    return () => controller.abort();
  }, [id, reloadCount]);

  if (loadState === "loading" || loadedKey !== `${id}:${reloadCount}`) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }} aria-label="Carregando produto">
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Skeleton variant="rounded" height={420} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Skeleton variant="text" height={80} />
            <Skeleton variant="text" height={60} />
            <Skeleton variant="rounded" height={56} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  if (loadState === "error") {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              onClick={() => setReloadCount((count) => count + 1)}
            >
              Tentar novamente
            </Button>
          }
        >
          Não foi possível carregar este produto agora.
        </Alert>
      </Container>
    );
  }

  if (loadState === "not-found" || !product) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: "center" }}>
        <Typography variant="h5" gutterBottom>
          Produto não encontrado
        </Typography>
        <Button component={Link} to="/" variant="contained">
          Voltar ao catálogo
        </Button>
      </Container>
    );
  }

  const favorite = isFavorite(product.id);

  return (
    <Container maxWidth="lg" sx={{ pb: 6 }}>
      <Grid
        container
        spacing={3}
        sx={{ mt: { xs: 2, md: 6 }, alignItems: "stretch" }}
      >
        <Grid
          size={{ xs: 12, md: 8 }}
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <CardMedia
            component="img"
            height="420"
            image={product.imagePath}
            alt={product.name}
            sx={{ objectFit: "contain", p: 2 }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              height: "100%",
            }}
          >
            <Chip
              label={product.category.name}
              sx={{ alignSelf: "flex-start" }}
            />
            <Typography component="h1" variant="h4" fontWeight="bold">
              {product.name}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Rating value={product.rating.rate} precision={0.1} readOnly />
              <Typography variant="body2" color="text.secondary">
                {product.rating.rate.toFixed(1)} · {product.rating.count}{" "}
                avaliações
              </Typography>
            </Box>
            <Box>
              <Typography variant="h3" color="primary" fontWeight="bold">
                {formatBrlCents(product.priceCents)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Produto e avaliação demonstrativos do catálogo da ShopCart.
                {product.stock > 0
                  ? ` Estoque demonstrativo: ${product.stock} unidades.`
                  : " Sem estoque no momento."}
              </Typography>
            </Box>

            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1, mt: "auto" }}
            >
              <IconButton
                color="primary"
                aria-label="Diminuir quantidade"
                onClick={() =>
                  setQuantity((previous) => Math.max(previous - 1, 1))
                }
              >
                <Remove />
              </IconButton>
              <TextField
                value={quantity}
                slotProps={{
                  htmlInput: {
                    readOnly: true,
                    "aria-label": "Quantidade",
                    style: { textAlign: "center" },
                  },
                }}
                sx={{ width: 64 }}
                variant="outlined"
                size="small"
              />
              <IconButton
                color="primary"
                aria-label="Aumentar quantidade"
                onClick={() => setQuantity((previous) => previous + 1)}
              >
                <Add />
              </IconButton>
              <IconButton
                color={favorite ? "error" : "default"}
                aria-label={
                  favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"
                }
                aria-pressed={favorite}
                onClick={() => {
                  toggleFavorite(product);
                  showFeedback(
                    favorite
                      ? "Produto removido dos favoritos"
                      : "Produto favoritado",
                  );
                }}
              >
                {favorite ? <Favorite /> : <FavoriteBorder />}
              </IconButton>
            </Box>

            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={() => {
                addToCart(product, quantity);
                showFeedback(
                  `${quantity} ${quantity === 1 ? "item adicionado" : "itens adicionados"} ao carrinho`,
                );
              }}
            >
              Adicionar ao carrinho
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" gutterBottom>
          Detalhes do produto
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {product.description}
        </Typography>
      </Box>
    </Container>
  );
}
