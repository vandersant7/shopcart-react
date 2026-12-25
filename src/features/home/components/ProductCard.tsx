import { AddShoppingCart, Favorite, FavoriteBorder } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Rating,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import { useCart } from "../../../context/CartContext/useCart";
import { useFavorites } from "../../../context/FavoritesContext/useFavorites";
import { useFeedback } from "../../../context/FeedbackContext/useFeedback";
import { formatBrlCents } from "../../../domain/money";
import type { Product } from "../../../domain/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { showFeedback } = useFeedback();
  const favorite = isFavorite(product.id);

  const handleToggleFavorite = (): void => {
    toggleFavorite(product);
    showFeedback(
      favorite ? "Produto removido dos favoritos" : "Produto favoritado",
    );
  };

  const handleAddToCart = (): void => {
    addToCart(product);
    showFeedback("Produto adicionado ao carrinho");
  };

  return (
    <Card
      sx={{
        height: "100%",
        boxShadow: 3,
        display: "flex",
        flexDirection: "column",
        position: "relative",
        "&:hover": { boxShadow: 6 },
      }}
    >
      <IconButton
        aria-label={
          favorite
            ? `Remover ${product.title} dos favoritos`
            : `Favoritar ${product.title}`
        }
        aria-pressed={favorite}
        onClick={handleToggleFavorite}
        sx={{
          position: "absolute",
          top: 8,
          right: 8,
          zIndex: 1,
          bgcolor: "white",
          "&:hover": { bgcolor: "white" },
        }}
      >
        {favorite ? <Favorite color="error" /> : <FavoriteBorder />}
      </IconButton>

      <Link
        to={`/product/${product.id}`}
        style={{ textDecoration: "none", color: "inherit" }}
      >
        <CardMedia
          component="img"
          height="180"
          image={product.image}
          alt={product.title}
          loading="lazy"
          sx={{ objectFit: "contain", p: 2, backgroundColor: "#f5f5f5" }}
        />
        <CardContent>
          <Chip label={product.categoryLabel} size="small" sx={{ mb: 1 }} />
          <Typography
            variant="subtitle1"
            fontWeight="bold"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: "3rem",
            }}
            title={product.title}
          >
            {product.title}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, my: 1 }}>
            <Rating
              value={product.rating.rate}
              precision={0.1}
              readOnly
              size="small"
            />
            <Typography variant="caption" color="text.secondary">
              {product.rating.rate.toFixed(1)} ({product.rating.count})
            </Typography>
          </Box>
          <Typography variant="h6" color="primary" fontWeight="bold">
            {formatBrlCents(product.priceBrlCents)}
          </Typography>
        </CardContent>
      </Link>

      <Box sx={{ p: 2, pt: 0, mt: "auto" }}>
        <Button
          variant="contained"
          startIcon={<AddShoppingCart />}
          fullWidth
          onClick={handleAddToCart}
        >
          Adicionar ao carrinho
        </Button>
      </Box>
    </Card>
  );
}
