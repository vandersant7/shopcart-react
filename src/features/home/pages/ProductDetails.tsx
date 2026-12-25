import { Add, Favorite, FavoriteBorder, Remove } from "@mui/icons-material";
import {
  Box,
  Button,
  CardMedia,
  CircularProgress,
  Container,
  Grid,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useCart } from "../../../context/CartContext/useCart";
import { useFavorites } from "../../../context/FavoritesContext/useFavorites";
import type { Product } from "../../../domain/product";
import { formatCurrency } from "../../../utils/formatCurrency";

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async (): Promise<void> => {
      try {
        const response = await fetch(`https://fakestoreapi.com/products/${id}`);
        const data = (await response.json()) as Product | null;
        setProduct(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    void fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!product) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <Typography variant="h6">Produto não encontrado.</Typography>
      </Box>
    );
  }

  const favorite = isFavorite(product.id);

  return (
    <Container maxWidth="lg">
      <Grid container spacing={2} sx={{ mt: 10, alignItems: "stretch" }}>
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
            height="400"
            image={product.image}
            alt={product.title}
            sx={{ objectFit: "contain" }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              height: "100%",
            }}
          >
            <Typography
              component="h1"
              sx={{
                mb: 2,
                textAlign: { xs: "center", md: "left" },
                fontSize: { xs: "1.5rem", md: "2rem" },
                fontWeight: "bold",
              }}
            >
              {product.title}
            </Typography>

            <Typography variant="h3" sx={{ mx: "auto", mb: 3 }} color="primary">
              {formatCurrency(product.price)}
            </Typography>

            <Box
              sx={{
                mx: "auto",
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 3,
              }}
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
                sx={{ width: 60 }}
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
                onClick={() => toggleFavorite(product)}
              >
                {favorite ? <Favorite /> : <FavoriteBorder />}
              </IconButton>
            </Box>

            <Button
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              onClick={() => addToCart(product, quantity)}
            >
              Adicionar ao carrinho
            </Button>
          </Box>
        </Grid>
      </Grid>

      <Box sx={{ mt: 10, mb: 6 }}>
        <Typography variant="h5" sx={{ mb: 1 }}>
          Detalhes do Produto
        </Typography>
        <Typography variant="body1" color="text.secondary" fontSize="1.2rem">
          {product.description}
        </Typography>
      </Box>
    </Container>
  );
}
